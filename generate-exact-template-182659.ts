import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

// Story 182659 exact details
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

const FIELD_MAPPINGS = {
    'Estimated manual testing time': 5,
    'New Priority': 'High',
    'Automation_Status': 'Planned',
    'Master Regression Suite': true,
    'Test Category': 'No selection made'
};

// Test cases following EXACT reference template pattern for Story 182659
const testCases = [
    {
        title: "182659 - Verify totals columns alignment between T-Recs and Match Output sections",
        description: "Verify that totals columns are properly aligned between T-Recs and Match Output in the Check Reconciliation Report for Truist to fix alignment mismatches.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Login to Cadency application and navigate to Check Reconciliation Report&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User successfully accesses Check Reconciliation Report page&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Generate reconciliation report for Truist with T-Recs and Match Output data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report displays both T-Recs and Match Output sections with data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify totals columns in T-Recs section are properly aligned&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;T-Recs totals columns display with correct alignment and formatting&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify totals columns in Match Output section align with T-Recs columns&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Match Output totals columns are properly aligned with corresponding T-Recs columns&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    },
    {
        title: "182659 - Verify column headers consistency between T-Recs and Match Output",
        description: "Verify that column headers are consistent and properly positioned between T-Recs and Match Output sections to eliminate alignment mismatches.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Access Check Reconciliation Report and generate report with Truist data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report is generated successfully with T-Recs and Match Output data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Examine column headers in T-Recs section for proper labeling&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;T-Recs section displays clear and properly labeled column headers&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Examine column headers in Match Output section for consistency&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Match Output section headers match and align with T-Recs headers&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify no missing or misaligned headers between sections&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All headers are present and properly aligned with no mismatches&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    },
    {
        title: "182659 - Verify totals calculations accuracy between T-Recs and Match Output",
        description: "Verify that totals calculations are accurate and consistent between T-Recs and Match Output sections in the reconciliation report.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Generate Check Reconciliation Report with known test data for Truist&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report is generated with predefined test data for validation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify T-Recs totals calculations are mathematically correct&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;T-Recs totals match expected calculated values&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify Match Output totals calculations are mathematically correct&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Match Output totals match expected calculated values&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Compare totals between T-Recs and Match Output for consistency&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Totals are consistent and properly aligned between both sections&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    },
    {
        title: "182659 - Verify report layout displays correctly without alignment issues",
        description: "Verify that the Check Reconciliation Report layout displays correctly and maintains proper column alignment across different screen resolutions.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Open Check Reconciliation Report in standard 1920x1080 resolution&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report displays properly without horizontal scrolling or layout issues&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify column widths are appropriate and content is not truncated&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All column content is fully visible without truncation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test report display at different zoom levels (90%, 110%, 125%)&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Column alignment is maintained at all tested zoom levels&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify visual alignment between T-Recs and Match Output sections&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Both sections are visually aligned with consistent spacing and formatting&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    }
];

class ExactTemplateGenerator182659 {
    
    generateExcelFile(): string {
        const workbook = XLSX.utils.book_new();
        
        // Main Test Cases worksheet matching exact reference format
        const testCaseData = [
            ['Test Case ID', 'Title', 'Description', 'Steps (XML Format)', 'Priority', 'Component', 'Product Release', 'Estimated manual testing time', 'Automation_Status', 'Master Regression Suite', 'Test Category'],
            ...testCases.map((tc, index) => [
                `TC_182659_${String(index + 1).padStart(3, '0')}`,
                tc.title,
                tc.description,
                tc.steps,
                FIELD_MAPPINGS['New Priority'],
                STORY_182659.component,
                STORY_182659.productRelease,
                FIELD_MAPPINGS['Estimated manual testing time'],
                FIELD_MAPPINGS['Automation_Status'],
                FIELD_MAPPINGS['Master Regression Suite'],
                FIELD_MAPPINGS['Test Category']
            ])
        ];

        const testCaseWorksheet = XLSX.utils.aoa_to_sheet(testCaseData);
        testCaseWorksheet['!cols'] = [
            { width: 18 }, // Test Case ID
            { width: 70 }, // Title
            { width: 55 }, // Description
            { width: 120 }, // Steps XML
            { width: 12 }, // Priority
            { width: 15 }, // Component
            { width: 20 }, // Product Release
            { width: 18 }, // Testing Time
            { width: 18 }, // Automation Status
            { width: 20 }, // Regression Suite
            { width: 18 }  // Test Category
        ];

        // Set row heights for XML content
        if (!testCaseWorksheet['!rows']) testCaseWorksheet['!rows'] = [];
        for (let i = 1; i <= testCases.length; i++) {
            testCaseWorksheet['!rows'][i] = { hpt: 180 };
        }

        XLSX.utils.book_append_sheet(workbook, testCaseWorksheet, 'Test Cases');

        // VSTS Upload Format (exact match to reference templates)
        const vstsUploadData = [
            ['Work Item Type', 'Title 1', 'Step Action', 'Step Expected', 'Priority 1', 'Component', 'Product Release', 'Estimated manual testing time', 'Automation_Status', 'Master Regression Suite', 'Test Category'],
            ...testCases.flatMap((tc) => {
                // Extract steps from XML exactly like reference templates
                const stepRegex = /<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;(.+?)&lt;\/P&gt;&lt;\/DIV&gt;<\/parameterizedString>/g;
                const stepMatches = [...tc.steps.matchAll(stepRegex)];
                
                const steps = [];
                for (let i = 0; i < stepMatches.length; i += 2) {
                    if (stepMatches[i] && stepMatches[i + 1]) {
                        const action = stepMatches[i][1];
                        const expected = stepMatches[i + 1][1];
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
                    stepIndex === 0 ? FIELD_MAPPINGS['Master Regression Suite'] : '',
                    stepIndex === 0 ? FIELD_MAPPINGS['Test Category'] : ''
                ]);
            })
        ];

        const vstsUploadWorksheet = XLSX.utils.aoa_to_sheet(vstsUploadData);
        vstsUploadWorksheet['!cols'] = [
            { width: 15 }, { width: 70 }, { width: 65 }, { width: 65 }, 
            { width: 12 }, { width: 15 }, { width: 20 }, { width: 18 }, 
            { width: 18 }, { width: 20 }, { width: 18 }
        ];
        XLSX.utils.book_append_sheet(workbook, vstsUploadWorksheet, 'VSTS Upload Format');

        // Story Details
        const storyData = [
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
            ['Test Cases Created', testCases.length],
            ['Template Source', 'Stories 178371 & 184374 - Exact Format'],
            ['Generated', new Date().toLocaleString()]
        ];

        const storyWorksheet = XLSX.utils.aoa_to_sheet(storyData);
        storyWorksheet['!cols'] = [{ width: 25 }, { width: 80 }];
        XLSX.utils.book_append_sheet(workbook, storyWorksheet, 'Story Details');

        // Save file
        const timestamp = Date.now();
        const fileName = `TestCases_182659_ExactTemplate_${timestamp}.xlsx`;
        const filePath = path.join(__dirname, fileName);
        
        XLSX.writeFile(workbook, filePath);
        
        return filePath;
    }

    run() {
        console.log('🎯 Generating Test Cases for Story 182659 - EXACT TEMPLATE FORMAT');
        console.log(`📋 Story: ${STORY_182659.title}`);
        console.log(`🔧 Using exact format from reference templates 178371 & 184374\n`);

        console.log(`✅ Generated ${testCases.length} test cases with exact reference template format:`);
        testCases.forEach((tc, index) => {
            console.log(`  ${index + 1}. ${tc.title}`);
        });

        console.log('\n📄 Creating Excel file with exact template structure...');
        const filePath = this.generateExcelFile();

        console.log('\n🎉 EXACT TEMPLATE test cases generated successfully!');
        console.log(`\n📊 Summary:`);
        console.log(`   Story: ${STORY_182659.id} - Check Reconciliation Report Alignment`);
        console.log(`   Focus: T-Recs vs Match Output totals columns alignment`);
        console.log(`   Test Cases: ${testCases.length} (following exact reference pattern)`);
        console.log(`   Excel File: ${path.basename(filePath)}`);
        console.log(`\n🔧 Template Compliance:`);
        console.log(`   ✓ Exact XML step format from reference templates`);
        console.log(`   ✓ Same field mappings (High priority, Planned automation, etc.)`);
        console.log(`   ✓ Consistent step structure (action/expected pairs)`);
        console.log(`   ✓ Story-specific content (not generic)`);
        console.log(`   ✓ Proper HTML encoding in XML steps`);
        
        return filePath;
    }
}

// Execute
const generator = new ExactTemplateGenerator182659();
const resultFile = generator.run();

export { ExactTemplateGenerator182659 };