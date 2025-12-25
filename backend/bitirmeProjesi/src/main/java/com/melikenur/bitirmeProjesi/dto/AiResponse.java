package com.melikenur.bitirmeProjesi.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Collections;


@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class AiResponse {
    private String status;

    @JsonProperty("raw_text")
    private String rawText;

    @JsonProperty("parsed_items")
    private List<ParsedItemDTO> parsedItems = Collections.emptyList(); // Python'dan gelen ayrıştırılmış liste

    @JsonProperty("total_items_count")
    private int totalItemsCount;


}