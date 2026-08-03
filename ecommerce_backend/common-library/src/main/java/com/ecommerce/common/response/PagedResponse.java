package com.ecommerce.common.response;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Paginated API response for list endpoints.
 */
@Getter
@Setter
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class PagedResponse<T> {

    private boolean success;
    private String message;
    private LocalDateTime timestamp;
    private List<T> data;
    private int pageNumber;
    private int pageSize;
    private long totalElements;
    private int totalPages;
    private boolean last;
    private int status;

    /**
     * Explicit all-args constructor annotated with @JsonCreator so Jackson can
     * always deserialize this class — whether or not default typing is active in
     * the Redis ObjectMapper. Lombok's @AllArgsConstructor is removed to avoid
     * ambiguity between the implicit constructor and this one.
     */
    @JsonCreator
    public PagedResponse(
            @JsonProperty("success")       boolean success,
            @JsonProperty("message")       String message,
            @JsonProperty("timestamp")     LocalDateTime timestamp,
            @JsonProperty("data")          List<T> data,
            @JsonProperty("pageNumber")    int pageNumber,
            @JsonProperty("pageSize")      int pageSize,
            @JsonProperty("totalElements") long totalElements,
            @JsonProperty("totalPages")    int totalPages,
            @JsonProperty("last")          boolean last,
            @JsonProperty("status")        int status) {
        this.success       = success;
        this.message       = message;
        this.timestamp     = timestamp;
        this.data          = data;
        this.pageNumber    = pageNumber;
        this.pageSize      = pageSize;
        this.totalElements = totalElements;
        this.totalPages    = totalPages;
        this.last          = last;
        this.status        = status;
    }

    public static <T> PagedResponse<T> of(
            List<T> data,
            int pageNumber,
            int pageSize,
            long totalElements,
            int totalPages,
            boolean last) {
        PagedResponse<T> r = new PagedResponse<>();
        r.success       = true;
        r.message       = "Data retrieved successfully";
        r.timestamp     = LocalDateTime.now();
        r.data          = data;
        r.pageNumber    = pageNumber;
        r.pageSize      = pageSize;
        r.totalElements = totalElements;
        r.totalPages    = totalPages;
        r.last          = last;
        r.status        = 200;
        return r;
    }
}
