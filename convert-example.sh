#!/bin/bash

# Convert example-mop.txt to .docx
# This script tries multiple methods to create a Word document

echo "🔄 Converting example-mop.txt to example-mop.docx..."

# Method 1: Try LibreOffice
if command -v libreoffice &> /dev/null; then
    echo "📄 Using LibreOffice..."
    libreoffice --headless --convert-to docx example-mop.txt
    if [ -f "example-mop.docx" ]; then
        echo "✅ Success! Created example-mop.docx"
        exit 0
    fi
fi

# Method 2: Try pandoc
if command -v pandoc &> /dev/null; then
    echo "📄 Using Pandoc..."
    pandoc example-mop.txt -o example-mop.docx
    if [ -f "example-mop.docx" ]; then
        echo "✅ Success! Created example-mop.docx"
        exit 0
    fi
fi

# Method 3: Try unoconv
if command -v unoconv &> /dev/null; then
    echo "📄 Using unoconv..."
    unoconv -f docx example-mop.txt
    if [ -f "example-mop.docx" ]; then
        echo "✅ Success! Created example-mop.docx"
        exit 0
    fi
fi

# No conversion tool found
echo ""
echo "❌ No conversion tool found."
echo ""
echo "Please install one of the following:"
echo "  - LibreOffice: sudo apt install libreoffice (Linux) or brew install libreoffice (Mac)"
echo "  - Pandoc: sudo apt install pandoc (Linux) or brew install pandoc (Mac)"
echo ""
echo "Or convert manually:"
echo "  1. Open example-mop.txt in a text editor"
echo "  2. Copy all content (Ctrl+A, Ctrl+C)"
echo "  3. Paste into Microsoft Word or LibreOffice Writer"
echo "  4. Save as 'example-mop.docx'"
echo ""
echo "Or use an online converter:"
echo "  - https://convertio.co/txt-docx/"
echo "  - https://www.online-convert.com/"
echo ""

exit 1
