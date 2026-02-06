import * as XLSX from 'xlsx';
import * as path from 'path';

// Read the template Excel file to understand the exact format
function readTemplateFile() {
    try {
        const templatePath = 'C:\\Users\\bsaikiran\\GitHubCoPilotBestPractices\\docs\\Template VSTS (1).xlsx';
        
        console.log('📋 Reading template file:', templatePath);
        
        const workbook = XLSX.readFile(templatePath);
        console.log('📊 Worksheets found:', workbook.SheetNames);
        
        // Read each worksheet
        workbook.SheetNames.forEach((sheetName, index) => {
            console.log(`\n📄 Sheet ${index + 1}: ${sheetName}`);
            console.log('=' .repeat(50));
            
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
            
            // Show first 20 rows
            jsonData.slice(0, 20).forEach((row: any, rowIndex) => {
                if (row.some((cell: any) => cell !== '')) {
                    console.log(`Row ${rowIndex + 1}:`, row);
                }
            });
            
            if (jsonData.length > 20) {
                console.log(`... (${jsonData.length - 20} more rows)`);
            }
        });
        
    } catch (error) {
        console.error('❌ Error reading template file:', error);
    }
}

// Execute
readTemplateFile();