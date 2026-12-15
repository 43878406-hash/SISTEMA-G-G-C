package com.cibertec.market.controller;

import com.cibertec.market.dto.TransferRequestDTO;
import com.cibertec.market.dto.TransferResponseDTO;
import com.cibertec.market.service.TransferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/traspaso")
public class TransferController {
    private final TransferService transferService;

    @GetMapping
    public ResponseEntity<List<TransferResponseDTO>> read() {
        return ResponseEntity.ok(transferService.getAll());
    }

    @PostMapping
    public ResponseEntity<Map<String, String>> create(@RequestBody @Valid TransferRequestDTO transferRequestDTO) {
        String message = transferService.save(transferRequestDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", message));
    }
}
