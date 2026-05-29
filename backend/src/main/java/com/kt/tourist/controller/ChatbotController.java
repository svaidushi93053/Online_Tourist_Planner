package com.kt.tourist.controller;

import com.kt.tourist.dto.ApiResponse;
import com.kt.tourist.dto.ChatRequest;
import com.kt.tourist.service.ChatbotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotService chatbotService;

    @PostMapping("/suggest")
    public ResponseEntity<ApiResponse<Map<String, Object>>> suggest(@RequestBody ChatRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Suggestions", chatbotService.getSuggestions(req.getMessage(), req.getHistory())));
    }
}
