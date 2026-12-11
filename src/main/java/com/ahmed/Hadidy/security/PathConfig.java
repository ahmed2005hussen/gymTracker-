package com.ahmed.Hadidy.security;

import java.util.List;

/**
 * Central place for the public / secured URL patterns.
 */
public final class PathConfig {

    private PathConfig() {
    }

    public static final List<String> PUBLIC_PATHS = List.of(
            // auth
            "/api/auth/login",
            "/api/auth/register",
            "/api/users/register",
            // swagger
            "/ahmed-ui.html",
            "/swagger-ui/**",
            "/swagger-ui.html",
            "/my-api-docs/**",
            "/v3/api-docs/**",
            "/swagger-resources/**",
            "/webjars/**",
            "/error"
    );

    public static final List<String> SECURE_PATHS = List.of(
            "/api/**"
    );
}
