package com.careerpilot.backend;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;

import java.io.ByteArrayOutputStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CareerPilotIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String registerAndGetToken(String name, String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(new java.util.LinkedHashMap<String, String>() {{
            put("fullName", name);
            put("email", email);
            put("password", password);
        }});
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value(email.toLowerCase()))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.path("token").asText();
    }

    private byte[] createSamplePdf(String text) throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream cs = new PDPageContentStream(doc, page)) {
                cs.beginText();
                cs.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                cs.newLineAtOffset(50, 700);
                cs.showText(text);
                cs.endText();
            }
            doc.save(out);
            return out.toByteArray();
        }
    }

    @Test
    void healthEndpointIsPublic() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void protectedEndpointRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/dashboard"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void authLifecycleAndTokenRevocation() throws Exception {
        String token = registerAndGetToken("Alice Tester", "alice.test@example.com", "StrongPass123!");

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Alice Tester"));

        mockMvc.perform(post("/api/v1/auth/logout")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());

        // Immediate re-login within the same second must issue a fresh, non-revoked JWT
        String loginBody = "{\"email\":\"alice.test@example.com\",\"password\":\"StrongPass123!\"}";
        MvcResult reloginRes = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andReturn();
        String newToken = objectMapper.readTree(reloginRes.getResponse().getContentAsString()).path("token").asText();
        assertThat(newToken).isNotEqualTo(token);
        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + newToken))
                .andExpect(status().isOk());
    }

    @Test
    void userDataIsolationAndCrudFlows() throws Exception {
        String tokenA = registerAndGetToken("User Alpha", "alpha@example.com", "SecretPass123!");
        String tokenB = registerAndGetToken("User Beta", "beta@example.com", "SecretPass123!");

        // Upload real PDF as User Alpha
        byte[] pdfBytes = createSamplePdf("Senior Java Spring Boot Microservices Engineer");
        MockMultipartFile pdfFile = new MockMultipartFile(
                "file", "alpha-resume.pdf", "application/pdf", pdfBytes);

        MvcResult uploadRes = mockMvc.perform(multipart("/api/v1/resumes")
                        .file(pdfFile)
                        .param("title", "Alpha Backend Resume")
                        .param("makePrimary", "true")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.primary").value(true))
                .andReturn();

        JsonNode resumeJson = objectMapper.readTree(uploadRes.getResponse().getContentAsString());
        long resumeId = resumeJson.path("id").asLong();
        assertThat(resumeJson.path("extractedText").asText()).contains("Senior Java Spring Boot");

        // User Beta cannot access User Alpha's resume
        mockMvc.perform(get("/api/v1/resumes/" + resumeId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        // Create Job Application as User Alpha and verify analytics
        String appBody = """
                {
                  "company": "Acme Cloud",
                  "roleTitle": "Staff Engineer",
                  "status": "INTERVIEW",
                  "location": "Remote"
                }
                """;
        mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(appBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("INTERVIEW"));

        mockMvc.perform(get("/api/v1/applications/analytics")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalApplications").value(1))
                .andExpect(jsonPath("$.interviewRate").value(100.0));

        // User Beta sees 0 applications
        mockMvc.perform(get("/api/v1/applications/analytics")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalApplications").value(0));

        // Profile and skills for User Alpha
        mockMvc.perform(post("/api/v1/profile/skills")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Spring Boot\",\"category\":\"Backend\",\"proficiencyLevel\":\"EXPERT\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Spring Boot"));

        // Dashboard reflects real counts
        mockMvc.perform(get("/api/v1/dashboard")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resumeCount").value(1))
                .andExpect(jsonPath("$.applicationCount").value(1));
    }

    @Test
    void duplicateEmailInvalidPdfAndEditApplicationAndThemePersistence() throws Exception {
        String token = registerAndGetToken("Audit User", "audit.user@example.com", "AuditPass123!");

        // Duplicate registration must return 409 Conflict
        String dupBody = """
                {
                  "fullName": "Audit User 2",
                  "email": "AUDIT.USER@example.com",
                  "password": "AuditPass123!"
                }
                """;
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(dupBody))
                .andExpect(status().isConflict());

        // Non-PDF file must return 400 Bad Request
        MockMultipartFile badFile = new MockMultipartFile(
                "file", "notes.txt", "text/plain", "not a pdf".getBytes());
        mockMvc.perform(multipart("/api/v1/resumes")
                        .file(badFile)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());

        // Create and edit job application
        MvcResult createdApp = mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"company\":\"Beta Corp\",\"roleTitle\":\"Backend Dev\",\"status\":\"APPLIED\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        long appId = objectMapper.readTree(createdApp.getResponse().getContentAsString()).path("id").asLong();

        mockMvc.perform(put("/api/v1/applications/" + appId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"company\":\"Beta Corp\",\"roleTitle\":\"Senior Backend Dev\",\"status\":\"INTERVIEW\",\"notes\":\"Panel scheduled\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roleTitle").value("Senior Backend Dev"))
                .andExpect(jsonPath("$.status").value("INTERVIEW"))
                .andExpect(jsonPath("$.notes").value("Panel scheduled"));

        // Invalid status must return 400 Bad Request
        mockMvc.perform(patch("/api/v1/applications/" + appId + "/status")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"INVALID_STAGE\"}"))
                .andExpect(status().isBadRequest());

        // Theme preference persistence
        mockMvc.perform(put("/api/v1/settings/preferences")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"themePreference\":\"dark\",\"emailNotifications\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.themePreference").value("dark"))
                .andExpect(jsonPath("$.emailNotifications").value(false));

        mockMvc.perform(get("/api/v1/settings")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.themePreference").value("dark"));
    }
}
