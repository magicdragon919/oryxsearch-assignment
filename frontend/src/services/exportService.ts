import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { DashboardData } from '../types/api';

export class ExportService {

  /**
   * Helper function to capture individual chart elements
   */
  private static async captureChartElement(element: HTMLElement): Promise<string | null> {
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: element.offsetWidth,
        height: element.offsetHeight
      });
      return canvas.toDataURL('image/png', 1.0);
    } catch (error) {
      console.warn('Failed to capture chart element:', error);
      return null;
    }
  }
  
  /**
   * Export dashboard data as CSV
   */
  static exportToCSV(data: DashboardData): void {
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `dashboard-report-${timestamp}.csv`;

    // Prepare CSV content
    let csvContent = 'Dashboard Report\n';
    csvContent += `Generated on: ${new Date().toLocaleString()}\n\n`;

    // Summary section
    csvContent += 'SUMMARY\n';
    csvContent += `Total Documents,${data.total_documents}\n`;
    csvContent += `Agreement Types,${Object.keys(data.agreement_types).length}\n`;
    csvContent += `Jurisdictions,${Object.keys(data.jurisdictions).length}\n`;
    csvContent += `Industries,${Object.keys(data.industries).length}\n\n`;

    // Processing Status
    csvContent += 'PROCESSING STATUS\n';
    csvContent += 'Status,Count\n';
    Object.entries(data.processing_status).forEach(([status, count]) => {
      csvContent += `${status},${count}\n`;
    });
    csvContent += '\n';

    // Agreement Types
    csvContent += 'AGREEMENT TYPES\n';
    csvContent += 'Type,Count,Percentage\n';
    const totalAgreements = Object.values(data.agreement_types).reduce((sum, count) => sum + count, 0);
    Object.entries(data.agreement_types).forEach(([type, count]) => {
      const percentage = totalAgreements > 0 ? ((count / totalAgreements) * 100).toFixed(1) : '0';
      csvContent += `"${type}",${count},${percentage}%\n`;
    });
    csvContent += '\n';

    // Jurisdictions
    csvContent += 'JURISDICTIONS\n';
    csvContent += 'Jurisdiction,Count,Percentage\n';
    const totalJurisdictions = Object.values(data.jurisdictions).reduce((sum, count) => sum + count, 0);
    Object.entries(data.jurisdictions).forEach(([jurisdiction, count]) => {
      const percentage = totalJurisdictions > 0 ? ((count / totalJurisdictions) * 100).toFixed(1) : '0';
      csvContent += `"${jurisdiction}",${count},${percentage}%\n`;
    });
    csvContent += '\n';

    // Industries
    csvContent += 'INDUSTRIES\n';
    csvContent += 'Industry,Count,Percentage\n';
    const totalIndustries = Object.values(data.industries).reduce((sum, count) => sum + count, 0);
    Object.entries(data.industries).forEach(([industry, count]) => {
      const percentage = totalIndustries > 0 ? ((count / totalIndustries) * 100).toFixed(1) : '0';
      csvContent += `"${industry}",${count},${percentage}%\n`;
    });
    csvContent += '\n';

    // Geography Summary
    csvContent += 'GEOGRAPHIC COVERAGE\n';
    csvContent += 'Location,Count,Percentage\n';
    const totalGeography = Object.values(data.geography_summary).reduce((sum, count) => sum + count, 0);
    Object.entries(data.geography_summary).forEach(([location, count]) => {
      const percentage = totalGeography > 0 ? ((count / totalGeography) * 100).toFixed(1) : '0';
      csvContent += `"${location}",${count},${percentage}%\n`;
    });

    // Create and download CSV file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Capture individual chart elements for better PDF layout
   */
  static async captureChartElements(dashboardElement: HTMLElement): Promise<string[]> {
    const chartImages: string[] = [];

    try {
      // Find chart containers (adjust selectors based on your chart structure)
      const chartSelectors = [
        '[data-testid="agreement-types-chart"]',
        '[data-testid="jurisdictions-pie-chart"]',
        '[data-testid="coverage-table"]',
        '.recharts-wrapper',  // Recharts containers
        'canvas'  // Any canvas elements
      ];

      for (const selector of chartSelectors) {
        const elements = dashboardElement.querySelectorAll(selector);

        for (let i = 0; i < elements.length; i++) {
          const element = elements[i];
          try {
            const canvas = await html2canvas(element as HTMLElement, {
              scale: 2,
              useCORS: true,
              allowTaint: true,
              backgroundColor: '#ffffff'
            });

            chartImages.push(canvas.toDataURL('image/png', 1.0));
          } catch (error) {
            console.warn('Could not capture chart element:', selector, error);
          }
        }
      }
    } catch (error) {
      console.warn('Error capturing individual charts:', error);
    }

    return chartImages;
  }

  /**
   * Export dashboard as PDF with charts
   */
  static async exportToPDF(data: DashboardData, dashboardElement?: HTMLElement): Promise<void> {
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `dashboard-report-${timestamp}.pdf`;

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let yPosition = 20;

      // Title
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Dashboard Report', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Date
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 20;

      // Helper function to draw a simple table
      const drawTable = (headers: string[], rows: string[][], startY: number) => {
        const colWidth = (pageWidth - 40) / headers.length;
        let currentY = startY;

        // Draw headers
        pdf.setFillColor(63, 81, 181);
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.rect(20, currentY, pageWidth - 40, 8, 'F');

        headers.forEach((header, index) => {
          pdf.text(header, 22 + (index * colWidth), currentY + 6);
        });

        currentY += 8;

        // Draw rows
        pdf.setTextColor(0, 0, 0);
        pdf.setFont('helvetica', 'normal');

        rows.forEach((row, rowIndex) => {
          if (rowIndex % 2 === 0) {
            pdf.setFillColor(245, 245, 245);
            pdf.rect(20, currentY, pageWidth - 40, 8, 'F');
          }

          row.forEach((cell, cellIndex) => {
            pdf.text(cell, 22 + (cellIndex * colWidth), currentY + 6);
          });

          currentY += 8;
        });

        return currentY + 5;
      };

      // Summary section
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0);
      pdf.text('Summary', 20, yPosition);
      yPosition += 10;

      const summaryData = [
        ['Total Documents', data.total_documents.toString()],
        ['Agreement Types', Object.keys(data.agreement_types).length.toString()],
        ['Jurisdictions', Object.keys(data.jurisdictions).length.toString()],
        ['Industries', Object.keys(data.industries).length.toString()]
      ];

      yPosition = drawTable(['Metric', 'Value'], summaryData, yPosition);

      // Processing Status
      if (yPosition > pageHeight - 60) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Processing Status', 20, yPosition);
      yPosition += 10;

      const statusData = Object.entries(data.processing_status).map(([status, count]) => [
        status.charAt(0).toUpperCase() + status.slice(1),
        count.toString()
      ]);

      yPosition = drawTable(['Status', 'Count'], statusData, yPosition);

      // Agreement Types
      if (yPosition > pageHeight - 60) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Agreement Types', 20, yPosition);
      yPosition += 10;

      const totalAgreements = Object.values(data.agreement_types).reduce((sum, count) => sum + count, 0);
      const agreementData = Object.entries(data.agreement_types).map(([type, count]) => {
        const percentage = totalAgreements > 0 ? ((count / totalAgreements) * 100).toFixed(1) : '0';
        return [type, count.toString(), `${percentage}%`];
      });

      yPosition = drawTable(['Agreement Type', 'Count', 'Percentage'], agreementData, yPosition);

      // Jurisdictions
      if (yPosition > pageHeight - 60) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Jurisdictions', 20, yPosition);
      yPosition += 10;

      const totalJurisdictions = Object.values(data.jurisdictions).reduce((sum, count) => sum + count, 0);
      const jurisdictionData = Object.entries(data.jurisdictions).map(([jurisdiction, count]) => {
        const percentage = totalJurisdictions > 0 ? ((count / totalJurisdictions) * 100).toFixed(1) : '0';
        return [jurisdiction, count.toString(), `${percentage}%`];
      });

      yPosition = drawTable(['Jurisdiction', 'Count', 'Percentage'], jurisdictionData, yPosition);

      // Industries
      if (yPosition > pageHeight - 60) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Industries', 20, yPosition);
      yPosition += 10;

      const totalIndustries = Object.values(data.industries).reduce((sum, count) => sum + count, 0);
      const industryData = Object.entries(data.industries).map(([industry, count]) => {
        const percentage = totalIndustries > 0 ? ((count / totalIndustries) * 100).toFixed(1) : '0';
        return [industry, count.toString(), `${percentage}%`];
      });

      yPosition = drawTable(['Industry', 'Count', 'Percentage'], industryData, yPosition);

      // Add charts if dashboard element is provided
      if (dashboardElement) {
        try {
          // Add a new page for charts
          pdf.addPage();
          yPosition = 20;

          pdf.setFontSize(16);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Dashboard Charts', 20, yPosition);
          yPosition += 15;

          const canvas = await html2canvas(dashboardElement, {
            scale: 2,  // Higher scale for better quality
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff',
            width: dashboardElement.scrollWidth,
            height: dashboardElement.scrollHeight,
            scrollX: 0,
            scrollY: 0
          });

          const imgData = canvas.toDataURL('image/png', 1.0);  // High quality

          // Calculate dimensions to fit the page properly
          const maxWidth = pageWidth - 40;  // Leave 20mm margin on each side
          const maxHeight = pageHeight - yPosition - 20;  // Leave space for title and bottom margin

          console.log('Canvas original size:', canvas.width, 'x', canvas.height);
          console.log('Available PDF space:', maxWidth, 'x', maxHeight);

          // Calculate scaling to fit within page bounds while maintaining aspect ratio
          const canvasAspectRatio = canvas.width / canvas.height;

          // Start with full width and calculate height
          let imgWidth = maxWidth;
          let imgHeight = maxWidth / canvasAspectRatio;

          // If calculated height exceeds available space, scale based on height instead
          if (imgHeight > maxHeight) {
            imgHeight = maxHeight;
            imgWidth = maxHeight * canvasAspectRatio;
          }

          // Ensure minimum readable size (at least 120mm height for charts)
          const minHeight = 120;
          if (imgHeight < minHeight && maxHeight >= minHeight) {
            imgHeight = Math.min(minHeight, maxHeight);
            imgWidth = imgHeight * canvasAspectRatio;

            // If width exceeds page after scaling, reduce proportionally
            if (imgWidth > maxWidth) {
              const scale = maxWidth / imgWidth;
              imgWidth = maxWidth;
              imgHeight = imgHeight * scale;
            }
          }

          console.log('PDF Chart dimensions:', {
            canvasSize: { width: canvas.width, height: canvas.height },
            pdfSize: { width: imgWidth, height: imgHeight },
            pageSize: { width: pageWidth, height: pageHeight },
            maxSize: { width: maxWidth, height: maxHeight }
          });

          // Center the image horizontally on the page
          const xPosition = (pageWidth - imgWidth) / 2;

          // Add the image to PDF
          pdf.addImage(imgData, 'PNG', xPosition, yPosition, imgWidth, imgHeight);

          // If the image is very tall, add a note about potential continuation
          if (imgHeight >= maxHeight * 0.9) {
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'italic');
            pdf.text('Note: Charts may be scaled to fit page. View dashboard online for full detail.',
                    20, yPosition + imgHeight + 10);
          }

        } catch (error) {
          console.error('Could not capture dashboard charts:', error);

          // Add error message to PDF
          pdf.setFontSize(12);
          pdf.setFont('helvetica', 'normal');
          pdf.text('Charts could not be captured. Please view the dashboard online for visual charts.',
                  20, yPosition);

          // Add some debugging info
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'italic');
          pdf.text(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
                  20, yPosition + 15);
        }
      }

      // Save the PDF
      pdf.save(filename);

    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate PDF report');
    }
  }

  /**
   * Get formatted data for display
   */
  static getFormattedData(data: DashboardData) {
    return {
      summary: {
        totalDocuments: data.total_documents,
        agreementTypes: Object.keys(data.agreement_types).length,
        jurisdictions: Object.keys(data.jurisdictions).length,
        industries: Object.keys(data.industries).length
      },
      processingStatus: data.processing_status,
      agreementTypes: data.agreement_types,
      jurisdictions: data.jurisdictions,
      industries: data.industries,
      geography: data.geography_summary
    };
  }
}
