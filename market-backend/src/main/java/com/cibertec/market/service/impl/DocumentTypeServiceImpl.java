package com.cibertec.market.service.impl;

import com.cibertec.market.dto.DocumentTypeDTO;
import com.cibertec.market.exception.BusinessException;
import com.cibertec.market.model.DocumentType;
import com.cibertec.market.repository.DocumentTypeRepository;
import com.cibertec.market.service.DocumentTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DocumentTypeServiceImpl implements DocumentTypeService {

    private final DocumentTypeRepository documentTypeRepository;

    @Override
    public List<DocumentTypeDTO> getAllDocumentTypes() {
        return documentTypeRepository.findAll()
                .stream()
                .map(this::toDTO)
                .toList();
    }

    @Override
    public DocumentTypeDTO saveDocumentType(DocumentTypeDTO dto) {
        if (documentTypeRepository.existsByType(dto.getType())) {
            throw new BusinessException("El tipo de documento ya existe");
        }

        DocumentType documentType = new DocumentType();
        documentType.setType(dto.getType());
        documentType.setDescription(dto.getDescription());
        return toDTO(documentTypeRepository.save(documentType));
    }

    private DocumentTypeDTO toDTO(DocumentType documentType) {
        return DocumentTypeDTO.builder()
                .id(documentType.getId())
                .type(documentType.getType())
                .description(documentType.getDescription())
                .build();
    }
}