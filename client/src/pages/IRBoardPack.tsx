import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Copy, Download, FileText } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface BoardPackSection {
  id: string;
  label: string;
  checked: boolean;
}

export default function IRBoardPack() {
  const { toast } = useToast();
  const [sections, setSections] = useState<BoardPackSection[]>([
    { id: "macroUpdate", label: "Macro Update", checked: true },
    { id: "liquidityPosition", label: "Liquidity Position", checked: true },
    { id: "fxRatesUpdate", label: "FX & Rates Update", checked: true },
    { id: "shareRepurchaseProgress", label: "Share Repurchase Progress", checked: true },
    { id: "debtHighlights", label: "Debt Highlights", checked: false },
    { id: "issuanceWindow", label: "Issuance Window Commentary", checked: false },
  ]);

  const [generatedContent, setGeneratedContent] = useState<any>(null);

  const boardPackMutation = useMutation({
    mutationFn: async (selectedSections: string[]) => {
      const response = await apiRequest("POST", "/api/board-pack/generate", {
        sections: selectedSections
      });
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedContent(data);
      toast({
        title: "Board Pack Generated",
        description: "Board pack content has been successfully generated.",
      });
    },
    onError: () => {
      toast({
        title: "Generation Failed",
        description: "Failed to generate board pack. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSectionToggle = (sectionId: string) => {
    setSections(prev => prev.map(section => 
      section.id === sectionId 
        ? { ...section, checked: !section.checked }
        : section
    ));
  };

  const handleGenerate = () => {
    const selectedSections = sections
      .filter(section => section.checked)
      .map(section => section.id);
    
    if (selectedSections.length === 0) {
      toast({
        title: "No Sections Selected",
        description: "Please select at least one section to include in the board pack.",
        variant: "destructive",
      });
      return;
    }

    boardPackMutation.mutate(selectedSections);
  };

  const handleCopyToClipboard = () => {
    if (!generatedContent) return;
    
    const content = [
      "# Board Pack - Treasury Update",
      "",
      "## Macro Update",
      generatedContent.macroUpdate,
      "",
      "## Liquidity Position", 
      generatedContent.liquidityPosition,
      "",
      "## FX & Rates Update",
      generatedContent.fxRatesUpdate,
      "",
      "## Share Repurchase Progress",
      generatedContent.shareRepurchaseProgress,
    ].join("\n");

    navigator.clipboard.writeText(content);
    toast({
      title: "Copied to Clipboard",
      description: "Board pack content has been copied to your clipboard.",
    });
  };

  const formatContent = (content: any) => {
    if (!content) return "";
    
    return [
      "**Macro Update:**",
      content.macroUpdate,
      "",
      "**Liquidity Position:**", 
      content.liquidityPosition,
      "",
      "**FX & Rates Update:**",
      content.fxRatesUpdate,
      "",
      "**Share Repurchase Progress:**",
      content.shareRepurchaseProgress,
    ].join("\n\n");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Board Pack Generator</span>
          </CardTitle>
          <Button 
            onClick={handleGenerate}
            disabled={boardPackMutation.isPending}
            className="flex items-center space-x-2"
          >
            {boardPackMutation.isPending ? "Generating..." : "Generate Pack"}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Section Selection */}
            <div className="space-y-4">
              <h4 className="font-semibold text-slate-900">Sections to Include:</h4>
              <div className="space-y-3">
                {sections.map((section) => (
                  <div key={section.id} className="flex items-center space-x-3">
                    <Checkbox
                      id={section.id}
                      checked={section.checked}
                      onCheckedChange={() => handleSectionToggle(section.id)}
                    />
                    <label
                      htmlFor={section.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {section.label}
                    </label>
                  </div>
                ))}
              </div>
              
              <div className="pt-4 border-t border-slate-200">
                <h4 className="font-semibold text-slate-900 mb-3">Export Options:</h4>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleCopyToClipboard}
                    disabled={!generatedContent}
                    className="flex items-center space-x-2"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copy to Clipboard</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={!generatedContent}
                    className="flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export Markdown</span>
                  </Button>
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="space-y-4">
              <h4 className="font-semibold text-slate-900">Preview:</h4>
              <div className="bg-slate-50 p-4 rounded-lg min-h-[400px]">
                {boardPackMutation.isPending ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-slate-500">Generating board pack content...</div>
                  </div>
                ) : generatedContent ? (
                  <div className="space-y-4 text-sm text-slate-700">
                    <div>
                      <strong className="text-slate-900">Macro Update:</strong>
                      <p className="mt-1">{generatedContent.macroUpdate}</p>
                    </div>
                    <div>
                      <strong className="text-slate-900">Liquidity Position:</strong>
                      <p className="mt-1">{generatedContent.liquidityPosition}</p>
                    </div>
                    <div>
                      <strong className="text-slate-900">FX & Rates Update:</strong>
                      <p className="mt-1">{generatedContent.fxRatesUpdate}</p>
                    </div>
                    <div>
                      <strong className="text-slate-900">Share Repurchase Progress:</strong>
                      <p className="mt-1">{generatedContent.shareRepurchaseProgress}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center text-slate-500">
                      <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>Select sections and click "Generate Pack" to preview content</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Template Customization */}
      <Card>
        <CardHeader>
          <CardTitle>Template Customization</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Custom Commentary (Optional)
            </label>
            <Textarea
              placeholder="Add any additional commentary or context for this board pack..."
              className="min-h-[100px]"
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Checkbox id="include-charts" />
              <label htmlFor="include-charts" className="text-sm">Include charts in export</label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="executive-summary" />
              <label htmlFor="executive-summary" className="text-sm">Generate executive summary</label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
