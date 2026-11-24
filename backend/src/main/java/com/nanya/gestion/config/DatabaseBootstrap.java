package com.nanya.gestion.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationEnvironmentPreparedEvent;
import org.springframework.context.ApplicationListener;
import org.springframework.core.env.ConfigurableEnvironment;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Crée la base PostgreSQL au premier démarrage si elle n'existe pas encore,
 * afin que l'application desktop soit utilisable sans manipulation SQL.
 */
public class DatabaseBootstrap implements ApplicationListener<ApplicationEnvironmentPreparedEvent> {

    private static final Logger log = LoggerFactory.getLogger(DatabaseBootstrap.class);
    private static final Pattern PG_URL = Pattern.compile("^jdbc:postgresql://([^/]+)/([A-Za-z0-9_]+)(\\?.*)?$");

    @Override
    public void onApplicationEvent(ApplicationEnvironmentPreparedEvent event) {
        ConfigurableEnvironment env = event.getEnvironment();
        if (!env.getProperty("nanya.db.auto-create", Boolean.class, true)) {
            return;
        }
        String url = env.getProperty("spring.datasource.url", "");
        Matcher m = PG_URL.matcher(url);
        if (!m.matches()) {
            return;
        }
        String hostPort = m.group(1);
        String dbName = m.group(2);
        String user = env.getProperty("spring.datasource.username");
        String password = env.getProperty("spring.datasource.password");

        try (Connection c = DriverManager.getConnection("jdbc:postgresql://" + hostPort + "/postgres", user, password)) {
            try (PreparedStatement ps = c.prepareStatement("SELECT 1 FROM pg_database WHERE datname = ?")) {
                ps.setString(1, dbName);
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        return;
                    }
                }
            }
            try (Statement st = c.createStatement()) {
                st.executeUpdate("CREATE DATABASE \"" + dbName + "\" ENCODING 'UTF8'");
                log.info("Base de données '{}' créée.", dbName);
            }
        } catch (Exception e) {
            log.warn("Impossible de vérifier/créer la base '{}' : {}", dbName, e.getMessage());
        }
    }
}
