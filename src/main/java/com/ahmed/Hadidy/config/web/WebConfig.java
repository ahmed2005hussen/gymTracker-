package com.ahmed.Hadidy.config.web;

import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.web.method.HandlerTypePredicate;
import org.springframework.web.servlet.config.annotation.ApiVersionConfigurer;
import org.springframework.web.servlet.config.annotation.PathMatchConfigurer;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    /**
     * API versioning through a media type parameter.
     * Clients may send:  Accept: application/vnd.hadidy+json;v=1.0
     * If no version is sent, the default version (1.0) is used, so browsers
     * and the frontend work without extra headers.
     */
    @Override
    public void configureApiVersioning(ApiVersionConfigurer configurer) {
        configurer
                .useMediaTypeParameter(MediaType.parseMediaType("application/vnd.hadidy+json"), "v")
                .addSupportedVersions("1.0", "2.0")
                .setDefaultVersion("1.0")
                .setVersionRequired(false);
    }

    /**
     * Prefix only OUR controllers with /api (Swagger / springdoc keep their own paths).
     */
    @Override
    public void configurePathMatch(PathMatchConfigurer configurer) {
        configurer.addPathPrefix("/api", HandlerTypePredicate.forBasePackage("com.ahmed.Hadidy"));
    }
}
