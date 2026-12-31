package com.careercraft.service;

import com.careercraft.dto.ResumeTextResponse;
import com.careercraft.exception.ApiException;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;
import org.apache.poi.hwpf.HWPFDocument;
import org.apache.poi.hwpf.extractor.WordExtractor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ResumeTextExtractionService {
    private static final long MAX_FILE_SIZE_BYTES = 10L * 1024 * 1024;

    public ResumeTextResponse extractLegacyDoc(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Choose a non-empty legacy DOC file.");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Choose a resume smaller than 10 MB.");
        }
        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase(Locale.ROOT).endsWith(".doc")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Choose a legacy .doc file for server-side extraction.");
        }

        try (InputStream input = file.getInputStream();
                HWPFDocument document = new HWPFDocument(input);
                WordExtractor extractor = new WordExtractor(document)) {
            String text = extractor.getText().trim();
            if (text.isEmpty()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "No readable text was found in this DOC file.");
            }
            return new ResumeTextResponse(text);
        } catch (IOException | IllegalArgumentException exception) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST, "Could not read this DOC file. Choose a valid Word document.");
        }
    }
}
