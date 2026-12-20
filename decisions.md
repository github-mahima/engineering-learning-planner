# Engineering Learning Planner | FA550 capstone decisions

### Decision 1 | Capstone | December 3, 2026

**Context:**  I was preparing my capstone check-in, and the Engineering Skills Planning Explorer application had not yet been implemented. I needed to make sure the project question was clear and could be tested using the available data.

**AI tool used:** ChatGPT.

**Prompt or AI involvement:** I asked ChatGPT to help prepare the check-in using my original proposal, and the actual project progress.

**AI output:** ChatGPT suggested narrowing the project question to a measurable percentage-point comparison and removing some optional features. The proposed approach compared developer roles and used a minimum-count warning for small groups.

**AMR mark:** Modify

**Reasoning:** The proposal's own data section already confirmed its top-three-list prediction, so the new test needed to allow an unfavorable result. The proposed 10-percentage-point difference between roles and minimum count of 30 selections to flag thin evidence were project choices awaiting validation. The cleaned dataset had been inspected for the required fields and role counts, but the application and proposed comparisons remained unimplemented. The next checks were to calculate role-level language shares, check the sample-size rule and compare filtered outputs with reproducible calculations once the application existed.

### Decision 2 | Capstone | December 09, 2026

**Context:** I reviewed the first language metrics for the Engineering Learning Planner using the cleaned 2025 Stack Overflow Developer Survey.

**AI tool used:**  GPT.

**Prompt or AI involvement:** I asked GPT to calculate how many respondents used each language, wanted to use it, or wanted to use it without reporting prior use.

**AI output:** GPT created scripts/prepare_languages.py with a hardcoded input path. The script splits semicolon-separated answers into sets and subtracts the used languages from the wanted languages for each respondent. It exported counts and percentages to data/language_metrics.csv using the same denominator of 27,079 distinct respondents who answered both questions.

**AMR mark:** Modify

**Reasoning:** I independently checked the calculations against the original dataset and confirmed that 27,079 respondents were eligible, 6,055 reported using C, and 1,405 wanted to use C without reporting prior usage. I also reviewed the calculated results for Rust (21.56%) and Go (16.50%) and confirmed that both exceeded the 10% threshold. The results support the calculation approach, but I want to remove the hardcoded dataset path so the analysis can run on another computer without changing the source code.

### Decision 3 | Capstone | December 09, 2026

**Context:** The overall language percentages did not show which other languages interested developers with a particular technology background. I wanted the second visualization to support this comparison.

**AI tool used:** GPT

**Prompt or AI involvement:** I asked GPT to calculate learning-interest pathways for JavaScript users first, then extend the same calculation to all available source languages. I asked it to preserve the correct respondent counts and denominators.

**AI output:** GPT created scripts/prepare_pathways.py. The script identifies target languages that respondents want to work with but did not report having worked with. It excludes source-to-same-language pairs and supports generating all source-target combinations. The resulting dataset contains 1,722 pathways across 42 source languages.

**AMR mark:** Accept

**Reasoning:** I independently verified the JavaScript-to-Go pathway against the original cleaned dataset. Of 17,896 eligible JavaScript users, 3,348 wanted to work with Go without reporting its use (18.71%). The overall comparison was 4,468 out of 27,079 respondents (16.50%). I confirmed that the JavaScript-to-Go result remained unchanged when the script was expanded to all source languages. GPT also reproduced all 1,722 pathway records from the original dataset, and the values matched. I accepted this approach because it supports more specific comparisons than overall language popularity.

### Decision 4 | Capstone | December 10, 2026

**Context:** I needed a way to connect the processed survey data to my React application. The application should display the correct language information whenever a user selects a different programming language.

**AI tool used:** GPT.

**Prompt or AI involvement:** I asked GPT to create a FastAPI backend that reads the processed CSV files and provides the language metrics and learning pathways to the frontend. Initially, the API supported only JavaScript pathways. I later asked GPT to support all 42 source languages.

**AI output:** GPT created the FastAPI endpoints /api/languages and /api/pathways. The first endpoint provides language usage and interest data, while the second returns learning pathways for the selected source language. The backend reads the existing CSV files rather than recalculating the results.

**AMR mark:** Accept

**Reasoning:** I tested the API in my browser using JavaScript and Python and confirmed that it returned the correct source-language data. I also checked the JavaScript-to-Go result against the previously verified calculations. I accepted the implementation because it connects the processed data to both charts without changing the original calculations. It also allows users to explore different languages through the same application.

### Decision 5 | Capstone | December 12, 2026

**Context:** I wanted users to explore programming languages in the first chart and see related learning interests in the second chart. Both charts needed to work together so users could easily understand the relationship between them.

**AI tool used:**  GPT.

**Prompt or AI involvement:** I asked GPT to connect the Technology Landscape scatter plot with the Learning Pathways bar chart. I also requested a language dropdown, clickable chart points, and a detailed information panel showing the selected language's data.

**AI output:** GPT connected both charts using a shared language selection. Selecting a language in the first chart updates the second chart with its learning pathways. It also added information panels showing respondent counts, percentages, and comparisons.

**AMR mark:** Modify

**Reasoning:** The initial scatter plot was difficult to explore because several points were close together, and some information was repeated in the tooltips. I asked GPT to improve the selection controls, highlight the selected language, and make the information easier to read. I manually tested the connections using different languages, including Python, JavaScript, C++, and C#, and both charts updated correctly. I accepted the revised implementation because it made the application easier to navigate without changing the underlying data.

### Decision 6 | Capstone | December 12, 2026

**Context:** Some programming languages have fewer survey respondents than others. I wanted to make sure users understand that percentages based on small groups may be less reliable.

**AI tool used:**  GPT.

**Prompt or AI involvement:** I asked GPT to add a warning when fewer than 30 eligible respondents reported using the selected language. I also asked it to test the warning without modifying the original dataset.

**AI output:** GPT added a warning to the Learning Pathways chart for groups with fewer than 30 eligible respondents. It also tested the feature using simulated groups of 25 and 30 respondents. The warning appeared for 25 respondents but not for 30, and the chart data remained unchanged.

**AMR mark:** Accept

**Reasoning:** I reviewed the warning rule and asked GPT to test both sides of the 30-respondent threshold. The simulated tests passed, and the results remained visible even when the warning appeared. I accepted the implementation because it helps users interpret results from small groups more carefully without hiding any data. The smallest group in the actual dataset has 121 respondents, so the warning is a preventive feature rather than something currently shown for real survey groups.

### Decision 7 | Capstone | December 12, 2026

**Context:** Initially, the Learning Pathways chart displayed only the top 10 languages ranked by interest. I noticed that this limited how users could explore the data. It was difficult to compare more or fewer languages or identify languages that had higher interest within a selected group compared with the overall survey.

**AI tool used:**  GPT.

**Prompt or AI involvement:** I discussed this limitation with ChatGPT and shared different ideas for improving the chart. I proposed adding Top 5, Top 10, and Top 15 filters so users could choose how many languages to display. I also suggested allowing users to sort languages by highest interest or percentage-point difference compared with the overall survey. After discussing these options, I asked GPT to implement the controls and ensure that the selected target and information panel updated correctly when the filters changed.

**AI output:** GPT  implemented the Top N filter and both sorting options. It added numeric sorting, updated the displayed languages based on the selected filter, and kept the selected target synchronized with the information panel. GPT also tested 294 simulated control changes across all 42 source languages.

**AMR mark:** Modify

**Reasoning:** I was not satisfied with the initial fixed Top 10 chart because it restricted how users could compare the results. Instead of keeping the original design, I proposed additional filters and discussed the implementation options with ChatGPT. I selected the Top N filter and two sorting methods because they provide more flexibility without making the chart unnecessarily complicated. After GPT implemented the changes, I manually tested all three Top N options and both sorting methods. I also checked that changing languages updated the chart and information panel correctly. I accepted the revised implementation because it addressed the limitation I identified while preserving the original data calculations.

### Decision 8 | Capstone | December, 13, 2026

**Context:** After completing the application, I needed to prepare the project for GitHub and make sure another person could understand and run it. I also wanted to avoid uploading unnecessary files or the original respondent-level survey dataset.

**AI tool used:**  GPT.

**Prompt or AI involvement:** I asked GPT to review the project structure, identify the files needed to run the application, and prepare the README, .gitignore, and dependency files. I also asked it to check which datasets should be included in GitHub.

**AI output:** GPT prepared the README with installation instructions, added a .gitignore to exclude unnecessary files, and created a dependency file for the data-processing scripts. It recommended including the two processed CSV files needed by the application while keeping the original dataset separate.

**AMR mark:** Modify

**Reasoning:** I reviewed the 17 files selected for the first commit and confirmed that the application code, required processed datasets, and documentation were included. I kept the original respondent-level dataset separate because the application can run using the smaller processed CSV files. I also checked that my latest UI changes were preserved before creating the first commit and uploading the project to GitHub. I accepted the project structure but kept further reproducibility testing as a remaining task because the application has not yet been tested from a fresh installation.

### Decision 9 | Capstone | December, 14, 2026

**Context:** The initial application was functional, but its design was too simple and did not clearly guide users through the two charts. I wanted a more professional dashboard that was visually appealing, easy to navigate, and suitable for engineering managers.

**AI tool used:**  GPT.

**Prompt or AI involvement:** I asked ChatGPT to suggest different dashboard layouts, color combinations, and visual designs. After reviewing the options, I selected a simple newspaper-inspired design. I then asked GPT to implement the design and improve the navigation, fonts, headings, and chart layout.

**AI output:** ChatGPT suggested several dashboard designs, including editorial and modern analytics styles. GPT implemented the selected design with a wider layout, connected charts, information panels, and section navigation.

**AMR mark:** Modify

**Reasoning:** I rejected the initial designs because they looked cluttered, used too many colors, and made it difficult to know where to focus. After reviewing different options, I selected a cleaner layout with fewer colors and more readable charts. I also requested sticky navigation, simpler fonts, and clearer headings because users needed an easier way to move between the two charts and understand the results. I manually tested the navigation and chart interactions and confirmed that the revised design worked correctly. I accepted the updated design because it improved usability while keeping the original data and calculations unchanged.


### Decision 10 | Capstone | December, 14, 2026

**Context:** My application was working locally, but I wanted my professor to explore it without installing anything. I needed a free hosting solution that supported my React frontend, FastAPI backend, and processed CSV files.

**AI tool used:**  GPT.

**Prompt or AI involvement:** I asked ChatGPT to suggest ways to share my application. It initially recommended temporary hosting. I discussed permanent deployment alternatives and chose Vercel. I then asked GPT to prepare and verify the deployment configuration.

**AI output:** ChatGPT suggested a temporary public link using Cloudflare Tunnel. GPT later created vercel.json, requirements.txt, and .vercelignore for permanent deployment and verified the application build and API endpoints.

**AMR mark:** Modify

**Reasoning:** I decided not to follow the initial temporary hosting suggestion because the link would depend on my laptop remaining active. I preferred a permanent, independently accessible website for my professor and future portfolio use. After comparing the alternatives, I selected Vercel, reviewed the configuration, deployed the application, and manually verified that all charts and interactions worked correctly.


### Decision 11 | Capstone | December, 15, 2026

**Context:** The professor reviewed the application and suggested improving the crowded lower-left portion of the Language Landscape scatter plot by providing a separate detail view. 

**AI tool:** ChatGPT.

**Prompt / AI involvement:** I asked GPT to identify the crowded region using actual survey data and add an expandable detail graph while preserving the original chart, calculations, and connected interactions. After reviewing the first version, I requested improvements to the expandable header, highlighted region, and explanatory messages.

**AI output:** GPT identified 20 languages within the 0–5% usage and interest region and implemented an expandable scatter plot with synchronized selection, clearer highlighting, and responsive styling. The production build and component checks passed.

**AMR mark:** **Modify**

**Reasoning:** I accepted the separate detail-view approach but requested usability refinements after manually reviewing it. I verified the main chart, expanded graph, language selections, and mobile layout before approving the changes. This addressed the professor's feedback without changing the analytical results or expanding the project scope.

### Decision 12 | Capstone | December, 20, 2026

**Context:** The professor identified few issues in my application: the small-sample warning did not appear for individual pathways, the Language Landscape details panel lacked interest without reported use, and the manager's question and original 10% check-in result were not visible on the page.

**AI tool:** ChatGPT.

**Prompt / AI involvement:** I asked GPT to make targeted corrections while preserving the original calculations and connected visualizations. I reviewed the updated interface and requested a less distracting presentation of the small-sample warnings.

**AI output:** GPT added the manager's question and original check-in result, showing Rust (21.56%) and Go (16.50%) above the 10% threshold and TypeScript (7.59%) below it. It also added wanted-without-reported-use counts and percentages to the Language Landscape panel and changed the pathway warning to check individual counts below 30.

**AMR mark:** **Modify**

**Reasoning:** I accepted the calculation-based corrections but modified the warning presentation after reviewing the interface. Repeated warnings made the chart crowded, so I chose a small symbol beside affected pathways and a short explanation in the selected-target panel. Mojo → Erlang (20 respondents) now displays the warning. ChatGPT checks passed, and I manually reviewed the updated display. Final production verification will be completed before resubmission.

### Decision 13 | Capstone | December, 20, 2026

**Context:** The professor noted that the capstone repository did not include the original A3 cleaning step, preventing readers from rebuilding `stack_overflow_clean.csv` from the raw Stack Overflow survey.

**AI tool:** ChatGPT.

**Prompt / AI involvement:** I asked ChatGPT to locate my original A3 project, identify the actual cleaning operations, and verify the results before making changes. I then requested a standalone version of the original survey-cleaning process and complete README instructions.

**AI output:** ChatGPT located the original A3 pipeline and added `scripts/clean_stack_overflow.py`, preserving the cleaning rules while excluding unrelated integration work. It updated the README with raw survey retrieval, cleaning, and aggregation commands. Independent reproduction checks reported byte-for-byte matches for the cleaned dataset and all three aggregate CSV files.

**AMR mark:** **Accept**

**Reasoning:** I accepted this approach because it reuses my original A3 cleaning logic instead of introducing new transformations. The verified pipeline reproduces 49,191 cleaned respondents, 27,079 eligible respondents, 42 language records, and 1,722 pathways. The original datasets and application calculations were not changed.