"use client";

import { useState, useEffect, useRef } from "react";
import {
  Bold,
  Italic,
  Underline,
  Save,
  FolderOpen,
  FileDown,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { rewriteText } from "@/ai/flows/rewrite-text";

export function Notepad() {
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const editableRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    if (editableRef.current) {
      const savedContent = localStorage.getItem("quicksribe_content");
      if (savedContent) {
        editableRef.current.innerHTML = savedContent;
      } else {
        editableRef.current.innerHTML =
          '<h1 class="font-headline text-3xl mb-4">Welcome to QuickScribe!</h1><p class="mb-2">This is your personal notepad. Start typing here.</p><p>Use the toolbar above to <strong>format</strong> your text, <em>rewrite with AI</em>, and more.</p>';
      }
    }
  }, []);

  const handleFormat = (command: string) => {
    document.execCommand(command, false);
    editableRef.current?.focus();
  };

  const handleSave = () => {
    if (editableRef.current) {
      localStorage.setItem("quicksribe_content", editableRef.current.innerHTML);
      toast({
        title: "Saved!",
        description: "Your note has been saved to local storage.",
      });
    }
  };

  const handleLoad = () => {
    if (editableRef.current) {
      const savedContent = localStorage.getItem("quicksribe_content");
      if (savedContent) {
        editableRef.current.innerHTML = savedContent;
        toast({
          title: "Loaded!",
          description: "Your note has been loaded from local storage.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Nothing to load",
          description: "No saved note found in local storage.",
        });
      }
    }
  };

  const handleExport = () => {
    if (editableRef.current) {
      const textContent = editableRef.current.innerText || "";
      const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "quicksribe-note.txt";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleRewrite = async () => {
    if (!editableRef.current || isLoading) return;

    const textToRewrite = editableRef.current.innerText;
    if (!textToRewrite.trim()) {
      toast({
        variant: "destructive",
        title: "Nothing to rewrite",
        description: "Please write some text before using Smart Rewrite.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await rewriteText({ text: textToRewrite });
      if (editableRef.current) {
        editableRef.current.innerHTML = result.rewrittenText.replace(
          /\n/g,
          "<br />"
        );
      }
      toast({
        title: "Text Rewritten!",
        description: "Your text has been revised by Smart Rewrite.",
      });
    } catch (error) {
      console.error("Rewrite failed:", error);
      toast({
        variant: "destructive",
        title: "Rewrite Failed",
        description: "Something went wrong while rewriting the text.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TooltipProvider>
      <Card className="w-full shadow-lg border-2 border-primary/20 bg-card">
        <CardHeader>
          <CardTitle className="font-headline text-4xl">QuickScribe</CardTitle>
          <CardDescription>
            Your calm and intelligent digital notepad.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-1 p-2 rounded-t-md bg-secondary border-b border-border flex-wrap">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => handleFormat('bold')}>
                  <Bold className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Bold</p></TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => handleFormat('italic')}>
                  <Italic className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Italic</p></TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => handleFormat('underline')}>
                  <Underline className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Underline</p></TooltipContent>
            </Tooltip>
            <Separator orientation="vertical" className="h-6 mx-2" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleSave}>
                  <Save className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Save Note</p></TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleLoad}>
                  <FolderOpen className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Load Note</p></TooltipContent>
            </Tooltip>
            <Separator orientation="vertical" className="h-6 mx-2" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleExport}>
                  <FileDown className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Export as .txt</p></TooltipContent>
            </Tooltip>
            <div className="flex-grow" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" onClick={handleRewrite} disabled={isLoading} className="bg-accent hover:bg-accent/80 text-accent-foreground border-accent-foreground/20">
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Smart Rewrite
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Improve style and clarity with AI</p></TooltipContent>
            </Tooltip>
          </div>
          {isClient ? (
            <div
              ref={editableRef}
              contentEditable={true}
              aria-label="Notepad"
              className="prose prose-sm sm:prose-base lg:prose-lg xl:prose-2xl m-0 max-w-none w-full min-h-[400px] p-4 bg-white rounded-b-md focus:outline-none focus:ring-2 focus:ring-ring border border-t-0 border-border shadow-inner"
            />
          ) : (
            <div className="w-full min-h-[400px] p-4 bg-white rounded-b-md border border-t-0 border-border shadow-inner animate-pulse"></div>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
