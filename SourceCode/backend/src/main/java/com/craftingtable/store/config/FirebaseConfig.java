package com.craftingtable.store.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

@Configuration
public class FirebaseConfig {

    private static final Logger log = LoggerFactory.getLogger(FirebaseConfig.class);

    @Value("${app.firebase.credentials-path:src/main/resources/firebase-service-account.json}")
    private String credentialsPath;

    @PostConstruct
    public void initializeFirebase() {
        if (!FirebaseApp.getApps().isEmpty()) {
            return;
        }

        try (InputStream credentialsStream = resolveCredentialsStream()) {
            if (credentialsStream == null) {
                log.warn("Firebase service account file not found at '{}'. Protected endpoints will reject tokens until configured.", credentialsPath);
                return;
            }

            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(credentialsStream))
                    .build();

            FirebaseApp.initializeApp(options);
            log.info("Firebase Admin SDK initialized successfully.");
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize Firebase Admin SDK: " + ex.getMessage(), ex);
        }
    }

    private InputStream resolveCredentialsStream() throws IOException {
        Path externalPath = Path.of(credentialsPath);
        if (Files.exists(externalPath)) {
            return Files.newInputStream(externalPath);
        }

        ClassPathResource classpathResource = new ClassPathResource("firebase-service-account.json");
        if (classpathResource.exists()) {
            return classpathResource.getInputStream();
        }

        return null;
    }
}
