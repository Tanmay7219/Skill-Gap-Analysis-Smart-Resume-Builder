package com.careercraft.controller;

import com.careercraft.dto.SkillAnalysisRequest;
import com.careercraft.dto.SkillAnalysisResponse;
import com.careercraft.service.SkillAnalysisService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/skills")
public class SkillController {
    private final SkillAnalysisService skillAnalysisService;

    public SkillController(SkillAnalysisService skillAnalysisService) {
        this.skillAnalysisService = skillAnalysisService;
    }

    @PostMapping("/analyze")
    public SkillAnalysisResponse analyze(
            Authentication authentication,
            @Valid @RequestBody SkillAnalysisRequest request) {
        return skillAnalysisService.analyze(authentication.getName(), request);
    }

    @GetMapping("/history")
    public List<SkillAnalysisResponse> history(Authentication authentication) {
        return skillAnalysisService.history(authentication.getName());
    }

    @GetMapping("/recommendations")
    public Map<String, List<String>> recommendations(Authentication authentication) {
        return Map.of("recommendations", skillAnalysisService.recommendations(authentication.getName()));
    }
}
