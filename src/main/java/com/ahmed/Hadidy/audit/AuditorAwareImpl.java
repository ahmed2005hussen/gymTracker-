package com.ahmed.Hadidy.audit;

import org.springframework.data.domain.AuditorAware;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component(value = "auditorAwareImpl")
public class AuditorAwareImpl implements AuditorAware<String> {

    private static final int MAX_LENGTH = 50;

    /**
     * The current logged-in username, or "SYSTEM" (e.g. during registration).
     */
    @Override
    public Optional<String> getCurrentAuditor() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String auditor = (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken)
                ? "SYSTEM"
                : auth.getName();
        return Optional.of(auditor.length() > MAX_LENGTH ? auditor.substring(0, MAX_LENGTH) : auditor);
    }
}
