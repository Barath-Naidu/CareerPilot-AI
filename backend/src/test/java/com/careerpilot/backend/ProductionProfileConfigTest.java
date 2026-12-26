package com.careerpilot.backend;

import org.hibernate.community.dialect.TiDBDialect;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import org.springframework.util.PropertyPlaceholderHelper;

import java.io.InputStream;
import java.util.Properties;

import static org.assertj.core.api.Assertions.assertThat;

class ProductionProfileConfigTest {

    @Test
    void tidbDialectIsAvailableOnClasspath() {
        TiDBDialect dialect = new TiDBDialect();
        assertThat(dialect).isNotNull();
    }

    @Test
    void prodPropertiesUseEnvPlaceholdersWithSecureTlsAndPort4000() throws Exception {
        Properties props = new Properties();
        try (InputStream is = new ClassPathResource("application-prod.properties").getInputStream()) {
            props.load(is);
        }

        String rawUrl = props.getProperty("spring.datasource.url");
        assertThat(rawUrl)
                .contains("${TIDB_HOST}")
                .contains("${TIDB_PORT:4000}")
                .contains("${TIDB_DATABASE}")
                .contains("sslMode=VERIFY_IDENTITY")
                .contains("enabledTLSProtocols=TLSv1.2,TLSv1.3");

        assertThat(props.getProperty("server.port")).isEqualTo("${PORT:${SERVER_PORT:8080}}");
        assertThat(props.getProperty("server.address")).isEqualTo("0.0.0.0");
        assertThat(props.getProperty("spring.datasource.username")).isEqualTo("${TIDB_USERNAME}");
        assertThat(props.getProperty("spring.datasource.password")).isEqualTo("${TIDB_PASSWORD}");
        assertThat(props.getProperty("spring.jpa.database-platform"))
                .isEqualTo("org.hibernate.community.dialect.TiDBDialect");
        assertThat(props.getProperty("spring.jpa.hibernate.ddl-auto"))
                .isEqualTo("${JPA_DDL_AUTO:update}");
        assertThat(props.getProperty("app.ai.provider")).isEqualTo("${AI_PROVIDER:groq}");
        assertThat(props.getProperty("app.ai.groq.base-url"))
                .isEqualTo("${GROQ_BASE_URL:https://api.groq.com/openai/v1}");
        assertThat(props.getProperty("app.ai.groq.model"))
                .isEqualTo("${GROQ_MODEL:openai/gpt-oss-120b}");
        assertThat(props.getProperty("app.ai.groq.api-key")).isEqualTo("${GROQ_API_KEY:}");

        Properties sampleEnv = new Properties();
        sampleEnv.setProperty("TIDB_HOST", "placeholder-gateway.tidbcloud.com");
        sampleEnv.setProperty("TIDB_DATABASE", "placeholder_db");
        PropertyPlaceholderHelper helper = new PropertyPlaceholderHelper("${", "}", ":", null, false);
        String resolved = helper.replacePlaceholders(rawUrl, sampleEnv::getProperty);
        assertThat(resolved).startsWith("jdbc:mysql://placeholder-gateway.tidbcloud.com:4000/placeholder_db?");
    }
}
