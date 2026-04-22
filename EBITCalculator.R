rm(list = ls())
getwd()

library(shiny)
library(ggplot2)
library(dplyr)

ui <- fluidPage(
  titlePanel("EBIT Improvement Calculator"),
  
  sidebarLayout(
    
    sidebarPanel(
      width = 3,
      
      tabsetPanel(
        
        tabPanel(
          "Base Values",
          numericInput("revenue", "Revenue", value = 816000, step = 1000),
          
          tags$h4("Costs"),
          numericInput("salary_costs", "Salary costs", value = 132000, step = 1000),
          numericInput("bonus", "Bonus", value = 12600, step = 500),
          numericInput("commission", "Commission", value = 24000, step = 500),
          numericInput("redundancy", "Redundancy and severance", value = 0, step = 500),
          numericInput("recruitment", "Recruitment", value = 22500, step = 500),
          numericInput("advertising", "Advertising", value = 40000, step = 1000),
          numericInput("data_costs", "Data costs", value = 105600, step = 1000),
          numericInput("royalties", "Royalties", value = 48000, step = 1000),
          numericInput("software", "Computer software", value = 16000, step = 500),
          numericInput("hardware", "Computer hardware", value = 21500, step = 500),
          numericInput("travel", "Travel", value = 5000, step = 500),
          numericInput("printing", "Printing and supplies", value = 5000, step = 500),
          numericInput("rent", "Facilities (rent)", value = 180000, step = 1000),
          numericInput("legal", "Legal costs", value = 100000, step = 1000),
          
          numericInput("budget_ebit", "EBIT target", value = 252110, step = 1000)
        ),
        
        tabPanel(
          "Adjustments",
          helpText("Positive revenue change increases revenue. Positive cost change increases costs."),
          numericInput("rev_adj", "Revenue change", value = 0, step = 1000),
          numericInput("salary_adj", "Salary costs change", value = 0, step = 1000),
          numericInput("bonus_adj", "Bonus change", value = 0, step = 500),
          numericInput("commission_adj", "Commission change", value = 0, step = 500),
          numericInput("redundancy_adj", "Redundancy and severance change", value = 0, step = 500),
          numericInput("recruitment_adj", "Recruitment change", value = 0, step = 500),
          numericInput("advertising_adj", "Advertising change", value = 0, step = 1000),
          numericInput("data_adj", "Data costs change", value = 0, step = 1000),
          numericInput("royalties_adj", "Royalties change", value = 0, step = 1000),
          numericInput("software_adj", "Computer software change", value = 0, step = 500),
          numericInput("hardware_adj", "Computer hardware change", value = 0, step = 500),
          numericInput("travel_adj", "Travel change", value = 0, step = 500),
          numericInput("printing_adj", "Printing and supplies change", value = 0, step = 500),
          numericInput("rent_adj", "Facilities (rent) change", value = 0, step = 1000),
          numericInput("legal_adj", "Legal costs change", value = 0, step = 1000)
        )
      )
    ),
    
    mainPanel(
      width = 9,
      
      fluidRow(
        column(4, wellPanel(
          h4("Current Forecast EBIT"),
          h3(textOutput("current_ebit", inline = TRUE))
        )),
        column(4, wellPanel(
          h4("Revised EBIT"),
          h3(textOutput("revised_ebit", inline = TRUE))
        )),
        column(4, wellPanel(
          h4("Improvement"),
          h3(textOutput("improvement", inline = TRUE))
        ))
      ),
      
      plotOutput("ebit_plot", height = "260px"),
      
      tableOutput("forecast_table")
    )
  )
)

server <- function(input, output) {
  
  current_values <- reactive({
    data.frame(
      Item = c(
        "Revenue",
        "Salary costs",
        "Bonus",
        "Commission",
        "Redundancy and severance",
        "Recruitment",
        "Advertising",
        "Data costs",
        "Royalties",
        "Computer software",
        "Computer hardware",
        "Travel",
        "Printing and supplies",
        "Facilities (rent)",
        "Legal costs"
      ),
      Current = c(
        input$revenue,
        input$salary_costs,
        input$bonus,
        input$commission,
        input$redundancy,
        input$recruitment,
        input$advertising,
        input$data_costs,
        input$royalties,
        input$software,
        input$hardware,
        input$travel,
        input$printing,
        input$rent,
        input$legal
      ),
      Adjustment = c(
        input$rev_adj,
        input$salary_adj,
        input$bonus_adj,
        input$commission_adj,
        input$redundancy_adj,
        input$recruitment_adj,
        input$advertising_adj,
        input$data_adj,
        input$royalties_adj,
        input$software_adj,
        input$hardware_adj,
        input$travel_adj,
        input$printing_adj,
        input$rent_adj,
        input$legal_adj
      )
    ) %>%
      mutate(Revised = Current + Adjustment)
  })
  
  current_ebit <- reactive({
    df <- current_values()
    current_revenue <- df$Current[df$Item == "Revenue"]
    current_costs <- sum(df$Current[df$Item != "Revenue"])
    current_revenue - current_costs
  })
  
  revised_ebit <- reactive({
    df <- current_values()
    revised_revenue <- df$Revised[df$Item == "Revenue"]
    revised_costs <- sum(df$Revised[df$Item != "Revenue"])
    revised_revenue - revised_costs
  })
  
  improvement_value <- reactive({
    revised_ebit() - current_ebit()
  })
  
  output$current_ebit <- renderText({
    paste0("$", format(round(current_ebit(), 0), big.mark = ","))
  })
  
  output$revised_ebit <- renderText({
    paste0("$", format(round(revised_ebit(), 0), big.mark = ","))
  })
  
  output$improvement <- renderText({
    paste0("$", format(round(improvement_value(), 0), big.mark = ","))
  })
  
  output$ebit_plot <- renderPlot({
    df <- data.frame(
      Scenario = c("EBIT Target", "Current Forecast EBIT", "Revised EBIT"),
      EBIT = c(input$budget_ebit, current_ebit(), revised_ebit())
    )
    
    ggplot(df, aes(x = Scenario, y = EBIT, fill = Scenario)) +
      geom_col(width = 0.6) +
      geom_text(
        aes(label = paste0("$", format(round(EBIT, 0), big.mark = ","))),
        vjust = -0.4,
        size = 4
      ) +
      scale_fill_manual(values = c(
        "EBIT Target" = "thistle",
        "Current Forecast EBIT" = "mediumorchid",
        "Revised EBIT" = "darkorchid4"
      )) +
      theme_minimal(base_size = 12) +
      theme(legend.position = "none") +
      labs(y = "EBIT", x = NULL) +
      scale_y_continuous(
        labels = function(x) paste0("$", format(round(x, 0), big.mark = ",", scientific = FALSE))
      )
  })
  
  output$forecast_table <- renderTable({
    current_values() %>%
      mutate(
        Current = paste0("$", format(round(Current, 0), big.mark = ",")),
        Adjustment = paste0("$", format(round(Adjustment, 0), big.mark = ",")),
        Revised = paste0("$", format(round(Revised, 0), big.mark = ","))
      )
  })
}

shinyApp(ui = ui, server = server)