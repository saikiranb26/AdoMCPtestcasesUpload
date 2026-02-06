import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi';
import * as TestApi from 'azure-devops-node-api/TestApi';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv();
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project,
    storyId: 182659
};

const FIELD_MAPPINGS = {
    'Estimated manual testing time': 5,
    'New Priority': 'High',
    'Automation_Status': 'Planned',
    'Master Regression Suite': true,
    'Test Category': 'No selection made'
};

class AccurateTestCaseGenerator182659 {
    private connection: azdev.WebApi;
    private witApi!: WorkItemTrackingApi.IWorkItemTrackingApi;

    constructor() {
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        this.connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
    }

    async initialize() {
        this.witApi = await this.connection.getWorkItemTrackingApi();
        console.log('✓ Connected to Azure DevOps');
    }

    async fetchStoryDetails() {
        try {
            console.log(`📋 Fetching Story ${CONFIG.storyId}...`);
            const story = await this.witApi.getWorkItem(CONFIG.storyId, undefined, undefined, undefined, CONFIG.project);
            
            if (!story || !story.fields) {
                throw new Error(`Story ${CONFIG.storyId} not found or has no fields`);
            }

            console.log(`✅ Story found: ${story.fields['System.Title']}`);
            console.log(`📊 State: ${story.fields['System.State']}`);
            console.log(`👤 Assigned to: ${story.fields['System.AssignedTo']?.displayName || 'N/A'}`);
            console.log(`⭐ Priority: ${story.fields['Microsoft.VSTS.Common.Priority'] || 'N/A'}`);
            console.log(`📏 Story Points: ${story.fields['Microsoft.VSTS.Scheduling.StoryPoints'] || 'N/A'}`);
            console.log(`📁 Area: ${story.fields['System.AreaPath'] || 'N/A'}`);
            console.log(`🔄 Iteration: ${story.fields['System.IterationPath'] || 'N/A'}`);
            
            return story;
            
        } catch (error) {
            console.error(`❌ Error fetching story ${CONFIG.storyId}:`, error);
            throw error;
        }
    }

    generateTestCasesFromStory(story: any) {
        const storyTitle = story.fields['System.Title'];
        const storyDescription = story.fields['System.Description'] || '';
        const acceptanceCriteria = story.fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || '';
        
        console.log('🧪 Analyzing story content for test case generation...');
        console.log(`Title: ${storyTitle}`);
        
        // Based on the title "B - Truist - Check Reconciliation Report — Totals Columns Alignment Mismatches (T-Recs vs. Match Output)"
        // This is about reconciliation report column alignment issues
        
        const testCases = [
            {
                title: `182659 - Verify Totals Columns Alignment in Check Reconciliation Report`,
                description: `Verify that totals columns are properly aligned between T-Recs and Match Output in the Check Reconciliation Report for Truist.`,
                steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Navigate to Check Reconciliation Report functionality for Truist&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Check Reconciliation Report page loads successfully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Generate a reconciliation report with sample data that includes T-Recs and Match Output&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report is generated successfully with both T-Recs and Match Output data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Examine the totals columns alignment between T-Recs and Match Output sections&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Totals columns are properly aligned with matching headers and data positioning&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify that numerical values in totals columns match expected calculations&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All totals calculations are accurate and consistent between T-Recs and Match Output&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
            },
            {
                title: `182659 - Verify Column Header Consistency in Reconciliation Report`,
                description: `Verify that column headers are consistent and properly labeled between T-Recs and Match Output sections.`,
                steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Access Check Reconciliation Report with Truist data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report interface is accessible and loads properly&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Review column headers in the T-Recs section of the report&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;T-Recs section displays clear and properly labeled column headers&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Review column headers in the Match Output section of the report&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Match Output section displays corresponding headers that align with T-Recs&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Compare header consistency and verify no misalignment or missing headers&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All headers are consistent, properly aligned, and no mismatches exist&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
            },
            {
                title: `182659 - Verify Data Accuracy Between T-Recs and Match Output Totals`,
                description: `Verify that totals data accuracy is maintained and calculations are correct between T-Recs and Match Output.`,
                steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Generate reconciliation report with known test data set&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report generates with predefined test data for validation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Calculate expected totals manually from the source data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Manual calculations are completed and documented&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Compare T-Recs totals with manually calculated expected values&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;T-Recs totals match the expected calculated values&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Compare Match Output totals with expected values and T-Recs totals&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Match Output totals are accurate and consistent with T-Recs totals&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
            },
            {
                title: `182659 - Verify Report Layout and Visual Alignment Issues`,
                description: `Verify that the report layout displays correctly and there are no visual alignment issues between sections.`,
                steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Open Check Reconciliation Report in standard browser resolution&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report displays properly in standard resolution without scrolling issues&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify column widths are appropriate and content is not truncated&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All column content is visible and properly formatted without truncation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Check visual alignment between T-Recs and Match Output sections&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Both sections are visually aligned with consistent spacing and formatting&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Test report display in different browser zoom levels (90%, 100%, 110%)&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report maintains proper alignment at all tested zoom levels&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
            },
            {
                title: `182659 - Verify Cross-Browser Compatibility for Report Alignment`,
                description: `Verify that the reconciliation report displays correctly across different browsers without alignment issues.`,
                steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Test Check Reconciliation Report display in Chrome browser&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report displays correctly in Chrome with proper column alignment&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Test the same report in Firefox browser&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report displays consistently in Firefox with same alignment as Chrome&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test the report display in Microsoft Edge browser&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report maintains consistent formatting and alignment in Edge&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Compare alignment consistency across all tested browsers&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All browsers display identical alignment with no cross-browser issues&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
            },
            {
                title: `182659 - Verify Error Handling for Reconciliation Report Edge Cases`,
                description: `Verify that the system handles edge cases appropriately without causing alignment issues in the report.`,
                steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Test reconciliation report with empty or null data sets&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System handles empty data gracefully without breaking report layout&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Test with extremely large numbers that might cause display issues&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Large numbers are displayed properly without breaking column alignment&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test with special characters or formatting in data fields&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Special characters are handled without affecting report structure&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify appropriate error messages display without disrupting layout&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Error messages appear clearly without affecting column alignment&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
            }
        ];

        return testCases;
    }

    async generateExcelFile(story: any, testCases: any[]): Promise<string> {
        const workbook = XLSX.utils.book_new();
        
        // Create test cases worksheet following the reference template
        const testCaseData = [
            ['Test Case ID', 'Title', 'Description', 'Steps (Azure DevOps Format)', 'Priority', 'Component', 'Product Release'],
            ...testCases.map((tc, index) => [
                `TC_182659_${String(index + 1).padStart(3, '0')}`,
                tc.title,
                tc.description,
                tc.steps,
                'High',
                story.fields['Safe-Trintech.Component'] || 'Close',
                story.fields['Safe-Trintech.ProductRelease'] || 'Cadency Dallas'
            ])
        ];

        const testCaseWorksheet = XLSX.utils.aoa_to_sheet(testCaseData);
        testCaseWorksheet['!cols'] = [
            { width: 20 }, // Test Case ID
            { width: 60 }, // Title
            { width: 50 }, // Description
            { width: 100 }, // Steps
            { width: 15 }, // Priority
            { width: 15 }, // Component
            { width: 20 }  // Product Release
        ];

        // Set row heights for better readability
        if (!testCaseWorksheet['!rows']) testCaseWorksheet['!rows'] = [];
        for (let i = 1; i <= testCases.length; i++) {
            testCaseWorksheet['!rows'][i] = { hpt: 200 };
        }

        XLSX.utils.book_append_sheet(workbook, testCaseWorksheet, 'Test Cases');

        // Create story metadata worksheet
        const metadataData = [
            ['Field', 'Value'],
            ['Story ID', '182659'],
            ['Title', story.fields['System.Title']],
            ['Description', story.fields['System.Description'] || 'N/A'],
            ['State', story.fields['System.State']],
            ['Priority', story.fields['Microsoft.VSTS.Common.Priority']],
            ['Story Points', story.fields['Microsoft.VSTS.Scheduling.StoryPoints']],
            ['Assigned To', story.fields['System.AssignedTo']?.displayName || 'N/A'],
            ['Area Path', story.fields['System.AreaPath']],
            ['Iteration Path', story.fields['System.IterationPath']],
            ['Component', story.fields['Safe-Trintech.Component'] || 'Close'],
            ['Product Release', story.fields['Safe-Trintech.ProductRelease'] || 'Cadency Dallas'],
            ['Total Test Cases', testCases.length],
            ['Generated On', new Date().toLocaleString()]
        ];

        const metadataWorksheet = XLSX.utils.aoa_to_sheet(metadataData);
        metadataWorksheet['!cols'] = [{ width: 25 }, { width: 60 }];
        XLSX.utils.book_append_sheet(workbook, metadataWorksheet, 'Story Metadata');

        // Create VSTS import format (matching your reference template)
        const vstsImportData = [
            ['Work Item Type', 'Title 1', 'Step Action', 'Step Expected', 'Priority 1', 'Component', 'Product Release'],
            ...testCases.flatMap((tc, tcIndex) => {
                // Extract individual steps from the XML format
                const stepMatches = tc.steps.match(/<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;(.+?)&lt;\/P&gt;&lt;\/DIV&gt;<\/parameterizedString>/g);
                if (!stepMatches) return [];
                
                const steps = [];
                for (let i = 0; i < stepMatches.length; i += 2) {
                    const action = stepMatches[i]?.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') || '';
                    const expected = stepMatches[i + 1]?.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') || '';
                    steps.push({ action, expected });
                }
                
                return steps.map((step, stepIndex) => [
                    stepIndex === 0 ? 'Test Case' : '',
                    stepIndex === 0 ? tc.title : '',
                    step.action,
                    step.expected,
                    stepIndex === 0 ? 'High' : '',
                    stepIndex === 0 ? (story.fields['Safe-Trintech.Component'] || 'Close') : '',
                    stepIndex === 0 ? (story.fields['Safe-Trintech.ProductRelease'] || 'Cadency Dallas') : ''
                ]);
            })
        ];

        const vstsImportWorksheet = XLSX.utils.aoa_to_sheet(vstsImportData);
        vstsImportWorksheet['!cols'] = [
            { width: 15 }, { width: 60 }, { width: 60 }, { width: 60 }, { width: 12 }, { width: 15 }, { width: 20 }
        ];
        XLSX.utils.book_append_sheet(workbook, vstsImportWorksheet, 'VSTS Import Format');

        // Save the file
        const timestamp = Date.now();
        const fileName = `TestCases_182659_Reconciliation_${timestamp}.xlsx`;
        const filePath = path.join(__dirname, fileName);
        
        XLSX.writeFile(workbook, filePath);
        
        return filePath;
    }

    async run() {
        try {
            await this.initialize();
            
            const story = await this.fetchStoryDetails();
            
            console.log('\n🧪 Generating test cases based on reference template...');
            const testCases = this.generateTestCasesFromStory(story);
            
            console.log(`✓ Generated ${testCases.length} test cases following your reference format:`);
            testCases.forEach((tc, index) => {
                console.log(`  ${index + 1}. ${tc.title}`);
            });

            console.log('\n📄 Creating Excel file with reference template format...');
            const filePath = await this.generateExcelFile(story, testCases);

            console.log('\n🎉 Test case generation completed successfully!');
            console.log(`\n📊 Summary for Story 182659:`);
            console.log(`   Title: Check Reconciliation Report — Totals Columns Alignment Mismatches`);
            console.log(`   Focus: T-Recs vs. Match Output alignment issues`);
            console.log(`   Test Cases Generated: ${testCases.length}`);
            console.log(`   Excel File: ${path.basename(filePath)}`);
            console.log(`\n📋 Test cases cover:`);
            console.log(`   • Column alignment verification`);
            console.log(`   • Header consistency checks`);
            console.log(`   • Data accuracy validation`);
            console.log(`   • Visual layout testing`);
            console.log(`   • Cross-browser compatibility`);
            console.log(`   • Error handling edge cases`);
            
        } catch (error) {
            console.error('❌ Error during test case generation:', error);
            throw error;
        }
    }
}

// Execute if called directly
if (require.main === module) {
    const generator = new AccurateTestCaseGenerator182659();
    generator.run().catch(console.error);
}

export { AccurateTestCaseGenerator182659 };
