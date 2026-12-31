package com.careercraft.controller;

import com.careercraft.dto.ResumeRequest;
import com.careercraft.dto.ResumeResponse;
import com.careercraft.dto.ResumeTextResponse;
import com.careercraft.service.ResumeService;
import com.careercraft.service.ResumeTextExtractionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {
    private final ResumeService resumeService;
    private final ResumeTextExtractionService resumeTextExtractionService;

    public ResumeController(ResumeService resumeService, ResumeTextExtractionService resumeTextExtractionService) {
        this.resumeService = resumeService;
        this.resumeTextExtractionService = resumeTextExtractionService;
    }

    @PostMapping(path = "/extract-doc", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResumeTextResponse extractLegacyDoc(
            @RequestParam(value = "file", required = false) MultipartFile file) {
        return resumeTextExtractionService.extractLegacyDoc(file);
    }

    @PostMapping
    public ResponseEntity<ResumeResponse> create(Authentication authentication, @Valid @RequestBody ResumeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(resumeService.create(authentication.getName(), request));
    }

    @GetMapping
    public List<ResumeResponse> list(Authentication authentication) {
        return resumeService.list(authentication.getName());
    }

    @GetMapping("/{id}")
    public ResumeResponse get(Authentication authentication, @PathVariable String id) {
        return resumeService.get(authentication.getName(), id);
    }

    @PutMapping("/{id}")
    public ResumeResponse update(
            Authentication authentication,
            @PathVariable String id,
            @Valid @RequestBody ResumeRequest request) {
        return resumeService.update(authentication.getName(), id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication authentication, @PathVariable String id) {
        resumeService.delete(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
