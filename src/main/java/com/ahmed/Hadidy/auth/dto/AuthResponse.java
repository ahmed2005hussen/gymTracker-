package com.ahmed.Hadidy.auth.dto;

public record AuthResponse(String token, String tokenType, String username, long expiresInMs) {
}
