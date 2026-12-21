package com.craftingtable.store.service;

import com.craftingtable.store.exception.BadRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class MediaStorageService {

    private static final Map<String, String> ALLOWED_CONTENT_TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/jpg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp",
            "image/gif", ".gif"
    );

    @Value("${app.media.dir:media}")
    private String mediaDir;

    public String storeProductImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequest("Please select an image file to upload.");
        }

        String contentType = file.getContentType();
        String extension = contentType != null
                ? ALLOWED_CONTENT_TYPES.get(contentType.trim().toLowerCase(Locale.ROOT))
                : null;

        if (extension == null) {
            throw new BadRequest("Unsupported file format. Allowed types: JPG, PNG, WEBP, GIF.");
        }

        String filename = UUID.randomUUID() + extension;
        Path targetDir = Paths.get(mediaDir, "products").toAbsolutePath().normalize();
        Path targetPath = targetDir.resolve(filename).normalize();

        if (!targetPath.startsWith(targetDir)) {
            throw new BadRequest("Invalid target path for image upload.");
        }

        try {
            Files.createDirectories(targetDir);
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded product image.", ex);
        }

        return "/media/products/" + filename;
    }
}
