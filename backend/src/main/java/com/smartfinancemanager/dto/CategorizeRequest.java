package com.smartfinancemanager.dto;

import jakarta.validation.constraints.Size;

public record CategorizeRequest(
        @Size(max = 150, message = "Title must not exceed 150 characters")
        String title,

        @Size(max = 1000, message = "Note must not exceed 1000 characters")
        String note
) {
    public String resolvedInput() {
        StringBuilder sb = new StringBuilder();
        if (title != null && !title.isBlank()) {
            sb.append(title.trim());
        }
        if (note != null && !note.isBlank()) {
            if (!sb.isEmpty()) {
                sb.append(" ");
            }
            sb.append(note.trim());
        }
        return sb.toString();
    }

    public String originalText() {
        if (note != null && !note.isBlank()) {
            return note;
        }
        return title != null ? title : "";
    }
}
