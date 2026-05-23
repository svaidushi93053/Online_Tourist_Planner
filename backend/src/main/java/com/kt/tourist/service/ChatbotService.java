package com.kt.tourist.service;

import com.kt.tourist.model.PackageStatus;
import com.kt.tourist.model.TravelPackage;
import com.kt.tourist.repository.TravelPackageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ChatbotService {

    private final TravelPackageRepository packageRepository;

    @Value("${openrouter.api-key}")
    private String apiKey;

    @Value("${openrouter.model}")
    private String model;

    @Value("${openrouter.url}")
    private String apiUrl;

    public Map<String, Object> getSuggestions(String userMessage) {
        List<TravelPackage> packages = packageRepository.findByStatus(PackageStatus.ACTIVE);

        StringBuilder pkgContext = new StringBuilder("Available travel packages:\n\n");
        for (TravelPackage pkg : packages) {
            pkgContext.append("ID: ").append(pkg.getId())
                    .append(" | Name: ").append(pkg.getName())
                    .append(" | Price: ₹").append(pkg.getPrice()).append(" per person")
                    .append(" | Duration: ").append(pkg.getTotalDays()).append("D/").append(pkg.getTotalNights()).append("N")
                    .append(" | Capacity: ").append(pkg.getCapacity()).append(" persons")
                    .append(" | Description: ").append(pkg.getDescription());
            if (!pkg.getDestinations().isEmpty()) {
                pkgContext.append(" | Destinations: ");
                pkg.getDestinations().forEach(d ->
                        pkgContext.append(d.getDestinationName()).append(" (")
                                .append(d.getSightseeingDetails()).append("), "));
            }
            pkgContext.append("\n");
        }

        String systemPrompt = """
                You are a helpful travel assistant for KT Tourist Planner.
                Given available packages, recommend the TOP 3 that best match the user's travel interest.
                Respond ONLY with valid JSON in this exact format (no markdown, no extra text):
                {"recommendations":[{"packageId":1,"packageName":"Name","price":5000,"duration":"3D/2N","reason":"Why this matches"},{"packageId":2,"packageName":"Name","price":6000,"duration":"4D/3N","reason":"Why this matches"},{"packageId":3,"packageName":"Name","price":7000,"duration":"5D/4N","reason":"Why this matches"}]}
                If fewer than 3 packages exist, recommend all available ones.
                """;

        String userPrompt = pkgContext + "\nUser request: " + userMessage;

        try {
            RestTemplate restTemplate = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(apiKey);
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("HTTP-Referer", "http://localhost:5173");
            headers.set("X-Title", "KT Tourist Planner");

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("model", model);
            body.put("messages", List.of(
                    Map.of("role", "system", "content", systemPrompt),
                    Map.of("role", "user", "content", userPrompt)
            ));

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    apiUrl, HttpMethod.POST, request,
                    new org.springframework.core.ParameterizedTypeReference<>() {});

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
            @SuppressWarnings("unchecked")
            Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
            String content = (String) message.get("content");

            // Parse JSON response
            content = content.trim();
            if (content.startsWith("```")) {
                content = content.replaceAll("```json\\n?", "").replaceAll("```\\n?", "").trim();
            }

            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            return mapper.readValue(content, Map.class);

        } catch (Exception e) {
            // Fallback: return top 3 packages directly
            Map<String, Object> fallback = new LinkedHashMap<>();
            List<Map<String, Object>> recs = new ArrayList<>();
            packages.stream().limit(3).forEach(pkg -> {
                Map<String, Object> rec = new LinkedHashMap<>();
                rec.put("packageId", pkg.getId());
                rec.put("packageName", pkg.getName());
                rec.put("price", pkg.getPrice());
                rec.put("duration", pkg.getTotalDays() + "D/" + pkg.getTotalNights() + "N");
                rec.put("reason", pkg.getDescription());
                recs.add(rec);
            });
            fallback.put("recommendations", recs);
            fallback.put("note", "AI service unavailable. Showing top packages.");
            return fallback;
        }
    }
}
