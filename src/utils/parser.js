/**
 * Parses a schedule HTML file's content to extract the WEEKS array and basic metadata.
 * It uses a bracket-matching approach to extract the javascript array definition safely.
 * 
 * @param {string} htmlContent - The raw text of the HTML file
 * @param {string} fileName - The name of the file (for fallback title and storage key)
 * @returns {object|null} The parsed schedule object containing title, weeks array, and fileName
 */
export function parseSchedule(htmlContent, fileName) {
  try {
    if (!htmlContent) {
      throw new Error("Empty HTML content");
    }

    // 1. Locate <script> tag contents
    const scriptStart = htmlContent.indexOf('<script>');
    const scriptEnd = htmlContent.lastIndexOf('</script>');
    if (scriptStart === -1 || scriptEnd === -1) {
      throw new Error("No <script> tag found");
    }
    const scriptText = htmlContent.substring(scriptStart + 8, scriptEnd);
    
    // 2. Extract WEEKS declaration
    const weeksIndex = scriptText.indexOf('WEEKS =');
    if (weeksIndex === -1) {
      throw new Error("No WEEKS variable found in script");
    }
    
    // Find the starting [ of the array
    const arrayStart = scriptText.indexOf('[', weeksIndex);
    if (arrayStart === -1) {
      throw new Error("No array start '[' found for WEEKS");
    }
    
    // Count matching brackets to find the end of the array
    let bracketCount = 0;
    let arrayEnd = -1;
    for (let i = arrayStart; i < scriptText.length; i++) {
      if (scriptText[i] === '[') bracketCount++;
      else if (scriptText[i] === ']') {
        bracketCount--;
        if (bracketCount === 0) {
          arrayEnd = i + 1;
          break;
        }
      }
    }
    
    if (arrayEnd === -1) {
      throw new Error("Unmatched brackets in WEEKS array");
    }
    
    const weeksString = scriptText.substring(arrayStart, arrayEnd);
    
    // Parse the JS array string safely
    const parseFn = new Function(`return ${weeksString}`);
    const weeks = parseFn();
    
    if (!Array.isArray(weeks)) {
      throw new Error("Parsed WEEKS is not an array");
    }
    
    // 3. Extract title
    let title = fileName.replace(/\.html$/, '').replace(/_/g, ' ').replace(/-/g, ' ');
    
    // Try to find title in <title>
    const titleMatch = htmlContent.match(/<title>([^<]+)<\/title>/i);
    if (titleMatch) {
      title = titleMatch[1];
    } else {
      // Try to find title in h2 with sr-only class
      const srOnlyH2Match = htmlContent.match(/<h2 class="sr-only">([^<]+)<\/h2>/i);
      if (srOnlyH2Match) {
        title = srOnlyH2Match[1];
      } else {
        // Try any h2 or h1
        const generalHeadingMatch = htmlContent.match(/<h[12][^>]*>([^<]+)<\/h[12]>/i);
        if (generalHeadingMatch) {
          title = generalHeadingMatch[1];
        }
      }
    }
    
    return {
      title: title.trim(),
      weeks: weeks,
      fileName: fileName
    };
  } catch (error) {
    console.error(`Failed to parse schedule "${fileName}":`, error);
    return null;
  }
}
