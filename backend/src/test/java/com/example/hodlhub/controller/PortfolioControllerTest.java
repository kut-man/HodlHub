package com.example.hodlhub.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.hodlhub.dto.response.ResponseChartDataDTO;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.service.PortfolioChartService;
import com.example.hodlhub.service.PortfolioService;
import com.example.hodlhub.util.exceptions.PortfolioNotExistsException;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(PortfolioController.class)
class PortfolioControllerTest extends ControllerTest {

  private static final String VALID_PORTFOLIO =
      """
      {"name": "Main", "color": "red", "avatar": "A"}
      """;

  @MockitoBean private PortfolioService portfolioService;
  @MockitoBean private PortfolioChartService portfolioChartService;

  @Test
  void createPortfolio_ValidPortfolio_ReturnsCreated() throws Exception {
    mockMvc
        .perform(
            post("/portfolio")
                .with(loggedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content(VALID_PORTFOLIO))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.message").value("Portfolio created successfully"));

    verify(portfolioService).save(any(Portfolio.class), eq(EMAIL));
  }

  @Test
  void createPortfolio_BlankName_ReturnsBadRequest() throws Exception {
    mockMvc
        .perform(
            post("/portfolio")
                .with(loggedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"name": " ", "color": "red", "avatar": "A"}
                    """))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.errors[0].message").value("Portfolio name is missing!"));

    verifyNoInteractions(portfolioService);
  }

  @Test
  void getPortfolios_ReturnsPortfolios() throws Exception {
    when(portfolioService.getUserPortfolioSummaries(EMAIL))
        .thenReturn(List.of(portfolio(1, "First"), portfolio(2, "Second")));

    mockMvc
        .perform(get("/portfolio").with(loggedIn()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.length()").value(2))
        .andExpect(jsonPath("$.data[0].id").value(1))
        .andExpect(jsonPath("$.data[0].name").value("First"))
        .andExpect(jsonPath("$.data[1].id").value(2))
        .andExpect(jsonPath("$.data[1].name").value("Second"));
  }

  @Test
  void getPortfolio_ExistingPortfolio_ReturnsPortfolio() throws Exception {
    when(portfolioService.getById(1, EMAIL)).thenReturn(portfolio(1, "First"));

    mockMvc
        .perform(get("/portfolio/1").with(loggedIn()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.id").value(1))
        .andExpect(jsonPath("$.data.name").value("First"));
  }

  @Test
  void getPortfolioChart_ReturnsChartData() throws Exception {
    LocalDateTime now = LocalDateTime.now();
    when(portfolioChartService.getPortfolioHistoricalValue(1, EMAIL, "1d"))
        .thenReturn(
            List.of(
                new ResponseChartDataDTO(now.minusDays(1), 10000.0),
                new ResponseChartDataDTO(now, 12000.0)));

    mockMvc
        .perform(get("/portfolio/1/chart/1d").with(loggedIn()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.length()").value(2))
        .andExpect(jsonPath("$.data[1].value").value(12000.0));
  }

  @Test
  void editPortfolio_ValidEdit_ReturnsOk() throws Exception {
    mockMvc
        .perform(
            put("/portfolio/1")
                .with(loggedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content(VALID_PORTFOLIO))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.message").value("Portfolio updated successfully"));

    verify(portfolioService).edit(any(Portfolio.class), eq(1), eq(EMAIL));
  }

  @Test
  void removePortfolio_ExistingPortfolio_ReturnsOk() throws Exception {
    mockMvc
        .perform(delete("/portfolio/1").with(loggedIn()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.message").value("Portfolio removed successfully"));

    verify(portfolioService).removePortfolioByNameAndHolder(1, EMAIL);
  }

  @Test
  void removePortfolio_MissingPortfolio_ReturnsBadRequest() throws Exception {
    doThrow(new PortfolioNotExistsException("/portfolio"))
        .when(portfolioService)
        .removePortfolioByNameAndHolder(99, EMAIL);

    mockMvc
        .perform(delete("/portfolio/99").with(loggedIn()))
        .andExpect(status().isBadRequest())
        .andExpect(
            jsonPath("$.message")
                .value("Portfolio does not exist! Please provide a valid portfolio ID."));
  }

  @Test
  void removeAsset_ExistingAsset_ReturnsOk() throws Exception {
    mockMvc
        .perform(delete("/portfolio/1/BTC").with(loggedIn()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.message").value("Asset removed successfully"));

    verify(portfolioService).removeAssetFromPortfolio(1, "BTC", EMAIL);
  }

  private static Portfolio portfolio(int id, String name) {
    Portfolio portfolio = new Portfolio();
    portfolio.setId(id);
    portfolio.setName(name);
    return portfolio;
  }
}
