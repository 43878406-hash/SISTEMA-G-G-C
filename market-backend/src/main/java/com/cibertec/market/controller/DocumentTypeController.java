package com.cibertec.market.controller;

import com.cibertec.market.dto.DocumentTypeDTO;
import com.cibertec.market.service.DocumentTypeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tipo-documento")
@RequiredArgsConstructor
public class DocumentTypeController {

    private final DocumentTypeService documentTypeService;

    @GetMapping("/listar")
    public ResponseEntity<List<DocumentTypeDTO>> listDocuments() {
        return ResponseEntity.ok(documentTypeService.getAllDocumentTypes());
    }

    @PostMapping("/crear")
    public ResponseEntity<DocumentTypeDTO> crearDocumento(@RequestBody @Valid DocumentTypeDTO documentTypeDTO) {
        return ResponseEntity.status(HttpStatus.CREATED).body(documentTypeService.saveDocumentType(documentTypeDTO));
    }
}