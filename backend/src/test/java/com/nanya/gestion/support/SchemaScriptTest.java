package com.nanya.gestion.support;

import jakarta.persistence.Entity;
import org.hibernate.boot.Metadata;
import org.hibernate.boot.MetadataSources;
import org.hibernate.boot.registry.StandardServiceRegistry;
import org.hibernate.boot.registry.StandardServiceRegistryBuilder;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;
import org.springframework.boot.orm.jpa.hibernate.SpringImplicitNamingStrategy;
import org.springframework.context.annotation.ClassPathScanningCandidateComponentProvider;
import org.springframework.core.type.filter.AnnotationTypeFilter;
import org.hibernate.boot.model.naming.CamelCaseToUnderscoresNamingStrategy;

import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Outil de développement : écrit le DDL PostgreSQL que Hibernate déduit des entités,
 * pour rédiger une nouvelle migration Flyway par comparaison.
 * <pre>mvn test -Dtest=SchemaScriptTest -Dnanya.schema.out=target/schema.sql</pre>
 * Ignoré lors d'un "mvn test" normal.
 */
class SchemaScriptTest {

    @Test
    void exportPostgresSchema() throws Exception {
        String out = System.getProperty("nanya.schema.out");
        Assumptions.assumeTrue(out != null && !out.isBlank(), "nanya.schema.out non défini");

        Path file = Path.of(out).toAbsolutePath();
        Files.deleteIfExists(file);
        StandardServiceRegistry registry = new StandardServiceRegistryBuilder()
                .applySetting("jakarta.persistence.schema-generation.database.action", "none")
                .applySetting("jakarta.persistence.schema-generation.scripts.action", "create")
                .applySetting("jakarta.persistence.schema-generation.scripts.create-target", file.toString())
                .applySetting("hibernate.hbm2ddl.delimiter", ";")
                .applySetting("hibernate.format_sql", "true")
                .applySetting("hibernate.dialect", "org.hibernate.dialect.PostgreSQLDialect")
                .applySetting("hibernate.boot.allow_jdbc_metadata_access", "false")
                .applySetting("hibernate.physical_naming_strategy", CamelCaseToUnderscoresNamingStrategy.class.getName())
                .applySetting("hibernate.implicit_naming_strategy", SpringImplicitNamingStrategy.class.getName())
                .build();
        MetadataSources sources = new MetadataSources(registry);
        var scanner = new ClassPathScanningCandidateComponentProvider(false);
        scanner.addIncludeFilter(new AnnotationTypeFilter(Entity.class));
        for (var bd : scanner.findCandidateComponents("com.nanya.gestion")) {
            sources.addAnnotatedClass(Class.forName(bd.getBeanClassName()));
        }
        Metadata metadata = sources.buildMetadata();
        metadata.buildSessionFactory().close();
        StandardServiceRegistryBuilder.destroy(registry);
    }
}
