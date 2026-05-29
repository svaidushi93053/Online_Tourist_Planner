package com.kt.tourist.service;

import com.kt.tourist.model.PackageStatus;
import com.kt.tourist.model.TravelPackage;
import com.kt.tourist.repository.TravelPackageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ChatbotService {

    private final TravelPackageRepository packageRepository;

    @Value("${openrouter.api-key}")
    private String apiKey;

    @Value("${openrouter.url}")
    private String apiUrl;

    private static final List<String> MODELS = List.of(
            "openai/gpt-oss-120b",
            "openai/gpt-4o-mini",
            "google/gemma-4-31b-it:free",
            "nvidia/nemotron-nano-9b-v2:free"
    );

    public Map<String, Object> getSuggestions(String userMessage, List<Map<String, String>> history) {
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
                You are a friendly travel assistant for WanderNest, an Indian travel booking platform.
                You have access to the following available travel packages:

                """ + pkgContext + """

                Rules:
                - For greetings, casual messages, or general questions: respond conversationally as plain text. Be warm and helpful.
                - ONLY when the user is clearly asking for travel recommendations, package suggestions, or trip planning help: respond with JSON.
                - When recommending, respond ONLY with valid JSON in this exact format (no markdown, no extra text):
                  {"recommendations":[{"packageId":1,"packageName":"Name","price":5000,"duration":"3D/2N","reason":"Why this matches the user's request"}]}
                - Include up to 3 best matching packages.
                - For everything else, respond as plain conversational text. Keep responses concise and friendly.
                """;

        String userPrompt = userMessage;

        Exception lastError = null;
        for (String model : MODELS) {
            try {
                Map<String, Object> result = callModel(model, systemPrompt, history, userMessage);
                if (result != null) return result;
            } catch (Exception e) {
                lastError = e;
            }
        }

        return buildFallback(packages);
    }

    private Map<String, Object> callModel(String model, String systemPrompt, List<Map<String, String>> history, String userMessage) throws Exception {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(8000);
        RestTemplate restTemplate = new RestTemplate(factory);
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("HTTP-Referer", "http://localhost:5173");
        headers.set("X-Title", "WanderNest");
        headers.set("X-OpenRouter-Title", "WanderNest");

        List<Map<String, Object>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", systemPrompt));
        if (history != null) {
            for (Map<String, String> h : history) {
                String role = h.get("role");
                String content = h.get("content");
                if (role != null && content != null && !content.isBlank()) {
                    messages.add(Map.of("role", role, "content", content));
                }
            }
        }
        messages.add(Map.of("role", "user", "content", userMessage));

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", model);
        body.put("messages", messages);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                apiUrl, HttpMethod.POST, request,
                new org.springframework.core.ParameterizedTypeReference<>() {});

        Map<String, Object> responseBody = response.getBody();
        if (responseBody == null) return null;

        // Check for API-level error
        if (responseBody.containsKey("error")) return null;

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
        if (choices == null || choices.isEmpty()) return null;

        @SuppressWarnings("unchecked")
        Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
        String content = (String) message.get("content");
        if (content == null || content.isBlank()) return null;

        content = cleanJson(content);

        com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        // If content starts with { it's a recommendations JSON, otherwise it's a plain chat reply
        if (content.startsWith("{")) {
            Map<String, Object> parsed = mapper.readValue(content, Map.class);
            parsed.put("type", "recommendations");
            return parsed;
        } else {
            Map<String, Object> chat = new LinkedHashMap<>();
            chat.put("type", "chat");
            chat.put("reply", content);
            return chat;
        }
    }

    private String cleanJson(String content) {
        content = content.trim();
        // Strip <think>...</think> blocks (some models emit chain-of-thought)
        content = content.replaceAll("(?s)<think>.*?</think>", "").trim();
        // Strip markdown code fences
        content = content.replaceAll("(?s)```json\\s*", "").replaceAll("(?s)```\\s*", "").trim();
        // Extract first JSON object if there's surrounding text
        int start = content.indexOf('{');
        int end = content.lastIndexOf('}');
        if (start >= 0 && end > start) {
            content = content.substring(start, end + 1);
        }
        return content;
    }

    private Map<String, Object> buildFallback(List<TravelPackage> packages) {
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
        fallback.put("type", "recommendations");
        fallback.put("recommendations", recs);
        fallback.put("note", "AI service is currently unavailable. Showing popular packages.");
        return fallback;
    }
}
