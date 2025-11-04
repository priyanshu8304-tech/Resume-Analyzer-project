# Resume Analyzer

A web-based application that extracts key information from PDF resumes including name, email, phone number, and skills.

## Features

- **Drag & Drop Interface**: Easy PDF upload with drag and drop functionality
- **PDF Text Extraction**: Uses PDF.js to extract text from PDF files
- **Smart Data Extraction**: Automatically identifies and extracts:
  - Name
  - Email address
  - Phone number
  - Technical skills
- **Results Table**: Displays extracted data in a clean, organized table
- **JSON Export**: Download extracted data as JSON file
- **Professional UI**: Modern, responsive design with gradient backgrounds and smooth animations
- **Error Handling**: Robust error handling for edge cases and malformed data

## How to Use

1. Open `index.html` in a web browser
2. Drag and drop PDF resume files onto the upload area, or click "browse files"
3. Wait for the processing to complete
4. View the extracted information in the results table
5. Click "Export JSON" to download the data

## Technical Implementation

### Technologies Used
- **HTML5**: Semantic markup and file input handling
- **CSS3**: Modern styling with gradients, animations, and responsive design
- **JavaScript (ES6+)**: Core application logic and PDF processing
- **PDF.js**: Client-side PDF text extraction library

### Key Features

#### PDF Processing
- Uses PDF.js library for client-side PDF text extraction
- Processes all pages of multi-page PDFs
- Handles various PDF formats and structures

#### Data Extraction Algorithms

**Name Extraction:**
- Looks for common name patterns at the beginning of documents
- Handles various formats: "First Last", "First Middle Last", all-caps names
- Fallback to capitalized word patterns

**Email Extraction:**
- Uses regex pattern matching for standard email formats
- Returns the first valid email found

**Phone Extraction:**
- Supports multiple phone number formats:
  - US format: (123) 456-7890
  - International: +1 (123) 456-7890
  - Various separators: spaces, dashes, dots, parentheses
- Formats output consistently

**Skills Extraction:**
- Comprehensive database of 50+ technical skills and keywords
- Categories include:
  - Programming languages
  - Frameworks and libraries
  - Databases
  - Cloud and DevOps tools
  - Data science tools
  - Mobile development
  - Other technologies
- Returns up to 10 most relevant skills found

#### Edge Case Handling
- **Malformed PDFs**: Graceful error handling with user feedback
- **Missing Information**: Shows "Not Found" for missing data
- **Multiple Files**: Processes multiple PDFs simultaneously
- **Large Files**: Efficient processing with loading indicators
- **Invalid File Types**: Validates PDF files only

#### UI/UX Features
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Loading States**: Visual feedback during processing
- **Error Messages**: Clear error and success notifications
- **Professional Styling**: Modern gradient design with smooth animations
- **Accessibility**: Keyboard navigation and screen reader friendly

## File Structure

```
resume-analyzer/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── script.js           # JavaScript application logic
└── README.md           # Project documentation
```

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Dependencies

- PDF.js (loaded via CDN)
- No additional dependencies required

## Future Enhancements

- Support for additional file formats (DOCX, TXT)
- Enhanced skill detection with machine learning
- Resume scoring and ranking
- Batch processing with progress tracking
- Integration with job boards and ATS systems

## License

This project is open source and available under the MIT License.
