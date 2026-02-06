import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

// Static story data for Story 182659 based on previous successful fetch
const STORY_182659 = {
    id: 182659,
    title: "B - Truist - Check Reconciliation Report — Totals Columns Alignment Mismatches (T-Recs vs. Match Output)",
    state: "In Test",
    assignedTo: "Bolem Sai Kiran",
    priority: 3,
    storyPoints: 3,
    component: "Close",
    productRelease: "Cadency Dallas",
    areaPath: "Cadency\\Safe Program\\Cadency Dallas\\Reconciliation",
    iterationPath: "Cadency\\Cadency Dallas\\Release 7\\Sprint 15"
};

// Field mappings from your reference templates
const FIELD_MAPPINGS = {
    'Estimated manual testing time': 5,
    'New Priority': 'High',
    'Automation_Status': 'Planned',
    'Master Regression Suite': true,
    'Test Category': 'No selection made'
};

class StaticTestCaseGenerator182659 {
    
    generateTestCasesForReconciliationAlignment() {
        console.log('🧪 Generating test cases for Story 182659: Check Reconciliation Report Alignment');
        console.log(`📋 Story: ${STORY_182659.title}`);
        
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
                title: `182659 - Verify Reconciliation Report Performance with Large Data Sets`,
                description: `Verify that the reconciliation report maintains proper alignment when processing large data sets.`,
                steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Load reconciliation report with large volume test data (1000+ records)&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report loads successfully with large data set without timeout&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify column alignment remains consistent with large data volume&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Column alignment is maintained regardless of data volume&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Check totals calculations accuracy with large data sets&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All totals are calculated correctly and display properly aligned&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify pagination or scrolling does not affect column alignment&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Alignment is preserved throughout pagination and scrolling&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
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

    generateExcelFile(testCases: any[]): string {
        const workbook = XLSX.utils.book_new();
        
        // Test Cases worksheet (Main format matching your reference)
        const testCaseData = [
            ['Test Case ID', 'Title', 'Description', 'Steps (Azure DevOps XML Format)', 'Priority', 'Component', 'Product Release', 'Estimated Testing Time', 'Automation Status'],
            ...testCases.map((tc, index) => [
                `TC_182659_${String(index + 1).padStart(3, '0')}`,
                tc.title,
                tc.description,
                tc.steps,
                FIELD_MAPPINGS['New Priority'],
                STORY_182659.component,
                STORY_182659.productRelease,
                FIELD_MAPPINGS['Estimated manual testing time'],
                FIELD_MAPPINGS['Automation_Status']
            ])
        ];

        const testCaseWorksheet = XLSX.utils.aoa_to_sheet(testCaseData);
        testCaseWorksheet['!cols'] = [
            { width: 20 }, // Test Case ID
            { width: 65 }, // Title
            { width: 50 }, // Description
            { width: 100 }, // Steps XML
            { width: 12 }, // Priority
            { width: 15 }, // Component
            { width: 20 }, // Product Release
            { width: 15 }, // Testing Time
            { width: 15 }  // Automation Status
        ];

        // Set row heights for XML steps
        if (!testCaseWorksheet['!rows']) testCaseWorksheet['!rows'] = [];
        for (let i = 1; i <= testCases.length; i++) {
            testCaseWorksheet['!rows'][i] = { hpt: 200 };
        }

        XLSX.utils.book_append_sheet(workbook, testCaseWorksheet, 'Test Cases');

        // VSTS Import format (matching your 178371/184374 templates)
        const vstsImportData = [
            ['Work Item Type', 'Title 1', 'Step Action', 'Step Expected', 'Priority 1', 'Component', 'Product Release', 'Estimated manual testing time', 'Automation_Status', 'Master Regression Suite'],
            ...testCases.flatMap((tc, tcIndex) => {
                // Extract steps from XML format
                const stepMatches = tc.steps.match(/<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;(.+?)&lt;\/P&gt;&lt;\/DIV&gt;<\/parameterizedString>/g) || [];
                
                const steps = [];
                for (let i = 0; i < stepMatches.length; i += 2) {
                    const actionMatch = stepMatches[i];
                    const expectedMatch = stepMatches[i + 1];
                    
                    if (actionMatch && expectedMatch) {
                        const action = actionMatch
                            .replace(/<parameterizedString[^>]*>/g, '')
                            .replace(/<\/parameterizedString>/g, '')
                            .replace(/&lt;DIV&gt;&lt;P&gt;/g, '')
                            .replace(/&lt;\/P&gt;&lt;\/DIV&gt;/g, '')
                            .replace(/&lt;/g, '<')
                            .replace(/&gt;/g, '>')
                            .replace(/&amp;/g, '&');
                            
                        const expected = expectedMatch
                            .replace(/<parameterizedString[^>]*>/g, '')
                            .replace(/<\/parameterizedString>/g, '')
                            .replace(/&lt;DIV&gt;&lt;P&gt;/g, '')
                            .replace(/&lt;\/P&gt;&lt;\/DIV&gt;/g, '')
                            .replace(/&lt;/g, '<')
                            .replace(/&gt;/g, '>')
                            .replace(/&amp;/g, '&');
                            
                        steps.push({ action, expected });
                    }
                }
                
                return steps.map((step, stepIndex) => [
                    stepIndex === 0 ? 'Test Case' : '',
                    stepIndex === 0 ? tc.title : '',
                    step.action,
                    step.expected,
                    stepIndex === 0 ? FIELD_MAPPINGS['New Priority'] : '',
                    stepIndex === 0 ? STORY_182659.component : '',
                    stepIndex === 0 ? STORY_182659.productRelease : '',
                    stepIndex === 0 ? FIELD_MAPPINGS['Estimated manual testing time'] : '',
                    stepIndex === 0 ? FIELD_MAPPINGS['Automation_Status'] : '',
                    stepIndex === 0 ? FIELD_MAPPINGS['Master Regression Suite'] : ''
                ]);
            })
        ];

        const vstsImportWorksheet = XLSX.utils.aoa_to_sheet(vstsImportData);
        vstsImportWorksheet['!cols'] = [
            { width: 15 }, { width: 65 }, { width: 60 }, { width: 60 }, 
            { width: 12 }, { width: 15 }, { width: 20 }, { width: 15 }, 
            { width: 15 }, { width: 15 }
        ];
        XLSX.utils.book_append_sheet(workbook, vstsImportWorksheet, 'VSTS Import Format');

        // Story Summary
        const summaryData = [
            ['Field', 'Value'],
            ['Story ID', STORY_182659.id],
            ['Title', STORY_182659.title],
            ['State', STORY_182659.state],
            ['Priority', STORY_182659.priority],
            ['Story Points', STORY_182659.storyPoints],
            ['Assigned To', STORY_182659.assignedTo],
            ['Component', STORY_182659.component],
            ['Product Release', STORY_182659.productRelease],
            ['Area Path', STORY_182659.areaPath],
            ['Iteration Path', STORY_182659.iterationPath],
            ['Total Test Cases Generated', testCases.length],
            ['Template Format Used', 'Reference Templates 178371 & 184374'],
            ['Generated On', new Date().toLocaleString()],
            ['Focus Area', 'T-Recs vs Match Output Alignment'],
            ['Test Coverage', 'Alignment, Headers, Data Accuracy, Cross-Browser, Performance, Error Handling']
        ];

        const summaryWorksheet = XLSX.utils.aoa_to_sheet(summaryData);
        summaryWorksheet['!cols'] = [{ width: 30 }, { width: 80 }];
        XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Story Summary');

        // Save file
        const timestamp = Date.now();
        const fileName = `TestCases_182659_TruistReconciliation_${timestamp}.xlsx`;
        const filePath = path.join(__dirname, fileName);
        
        XLSX.writeFile(workbook, filePath);
        
        return filePath;
    }

    run() {
        console.log('🚀 Starting Test Case Generation for Story 182659');
        console.log('📋 Story: B - Truist - Check Reconciliation Report — Totals Columns Alignment Mismatches');
        console.log('🎯 Focus: T-Recs vs. Match Output alignment issues\n');

        const testCases = this.generateTestCasesForReconciliationAlignment();
        
        console.log(`✅ Generated ${testCases.length} test cases following your reference template format:`);
        testCases.forEach((tc, index) => {
            console.log(`  ${index + 1}. ${tc.title.replace('182659 - ', '')}`);
        });

        console.log('\n📄 Creating Excel file with accurate template formatting...');
        const filePath = this.generateExcelFile(testCases);

        console.log('\n🎉 Test case generation completed successfully!');
        console.log(`\n📊 Final Summary:`);
        console.log(`   Story ID: ${STORY_182659.id}`);
        console.log(`   Title: ${STORY_182659.title}`);
        console.log(`   State: ${STORY_182659.state}`);
        console.log(`   Assigned To: ${STORY_182659.assignedTo}`);
        console.log(`   Test Cases Generated: ${testCases.length}`);
        console.log(`   Excel File: ${path.basename(filePath)}`);
        console.log(`\n📋 Test Coverage Areas:`);
        console.log(`   ✓ Column alignment verification`);
        console.log(`   ✓ Header consistency checks`);
        console.log(`   ✓ Data accuracy validation`);
        console.log(`   ✓ Visual layout testing`);
        console.log(`   ✓ Cross-browser compatibility`);
        console.log(`   ✓ Performance with large data sets`);
        console.log(`   ✓ Error handling edge cases`);
        console.log(`\n🔧 Template Format: Matches reference patterns from Stories 178371 & 184374`);
        console.log(`📝 XML Steps: Proper parameterizedString format with ActionStep structure`);
        console.log(`🔢 Field Mappings: All required fields included with correct values`);
        
        return filePath;
    }
}

// Execute
const generator = new StaticTestCaseGenerator182659();
const resultFile = generator.run();

export { StaticTestCaseGenerator182659 };