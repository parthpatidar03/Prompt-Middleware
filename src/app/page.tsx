'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PromptBlueprint } from '@/types/blueprint';
import { 
  Sparkles, 
  Wand2, 
  Rocket, 
  Loader2, 
  FileText, 
  User, 
  Target, 
  AlertCircle,
  Layout,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  X
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const initialBlueprint: PromptBlueprint = {
  persona: '',
  context: '',
  task: '',
  constraints: '',
  format: ''
};

export default function Home() {
  const [rawPrompt, setRawPrompt] = useState('');
  const [blueprint, setBlueprint] = useState<PromptBlueprint>(initialBlueprint);
  const [result, setResult] = useState('');
  const [isArchitectLoading, setIsArchitectLoading] = useState(false);
  const [isGenerateLoading, setIsGenerateLoading] = useState(false);
  const [showBlueprint, setShowBlueprint] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleRefine = async () => {
    if (!rawPrompt.trim()) {
      setError('Please enter a prompt first');
      return;
    }

    setError('');
    setIsArchitectLoading(true);
    setShowBlueprint(false);
    setResult('');

    try {
      const response = await fetch('/api/architect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawPrompt })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to refine prompt');
      }

      setBlueprint(data.blueprint);
      setShowBlueprint(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsArchitectLoading(false);
    }
  };

  const handleGenerate = async () => {
    setError('');
    setIsGenerateLoading(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blueprint })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate response');
      }

      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGenerateLoading(false);
    }
  };

  const handleBlueprintChange = (field: keyof PromptBlueprint, value: string) => {
    setBlueprint(prev => ({ ...prev, [field]: value }));
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8">
      {/* Backdrop for expanded view */}
      {isExpanded && (
        <div 
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
          onClick={() => setIsExpanded(false)}
        />
      )}

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
          Prompt Architect
        </h1>
        <p className="text-slate-400 text-lg">
          Transform vague ideas into powerful, structured prompts
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="max-w-7xl mx-auto mb-4">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-center gap-3 text-red-400">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* 3-Column Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Input */}
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50 shadow-xl shadow-slate-900/50">
          <CardHeader className="border-b border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-700/50">
                <FileText className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <CardTitle className="text-slate-100">Raw Idea</CardTitle>
                <CardDescription className="text-slate-400">
                  Enter your initial prompt
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <Textarea
              placeholder="e.g., 'help me understand react hooks' or 'write a python script for web scraping'"
              value={rawPrompt}
              onChange={(e) => setRawPrompt(e.target.value)}
              className="min-h-[200px] bg-slate-900/50 border-slate-600 text-slate-100 placeholder:text-slate-500 resize-none focus:border-blue-500 focus:ring-blue-500/20"
            />
            <Button 
              onClick={handleRefine}
              disabled={isArchitectLoading || !rawPrompt.trim()}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-medium shadow-lg shadow-purple-500/25"
            >
              {isArchitectLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Architect is thinking...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 mr-2" />
                  Refine Prompt
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Column 2: The Workbench (Blueprint Editor) */}
        <Card className={`bg-blue-950/30 backdrop-blur-xl border-blue-500/30 shadow-xl shadow-blue-900/20 transition-all duration-500 ${showBlueprint ? 'opacity-100' : 'opacity-50'}`}>
          <CardHeader className="border-b border-blue-500/20">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/20">
                <Sparkles className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-blue-100">Blueprint Workbench</CardTitle>
                <CardDescription className="text-blue-300/70">
                  Review and customize the structured prompt
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {!showBlueprint ? (
              <div className="flex flex-col items-center justify-center h-[300px] text-blue-300/50">
                <Layout className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-center">
                  Enter a raw idea and click &quot;Refine&quot; to see the blueprint
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label className="text-blue-200 flex items-center gap-2">
                    <User className="w-4 h-4" /> Persona
                  </Label>
                  <Input
                    value={blueprint.persona}
                    onChange={(e) => handleBlueprintChange('persona', e.target.value)}
                    className="bg-blue-900/30 border-blue-500/30 text-blue-100 placeholder:text-blue-400/50 focus:border-blue-400 focus:ring-blue-400/20"
                    placeholder="e.g., Senior React Engineer"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-blue-200 flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Context
                  </Label>
                  <Textarea
                    value={blueprint.context}
                    onChange={(e) => handleBlueprintChange('context', e.target.value)}
                    className="bg-blue-900/30 border-blue-500/30 text-blue-100 placeholder:text-blue-400/50 focus:border-blue-400 focus:ring-blue-400/20 min-h-[60px]"
                    placeholder="Background context..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-blue-200 flex items-center gap-2">
                    <Target className="w-4 h-4" /> Task
                  </Label>
                  <Textarea
                    value={blueprint.task}
                    onChange={(e) => handleBlueprintChange('task', e.target.value)}
                    className="bg-blue-900/30 border-blue-500/30 text-blue-100 placeholder:text-blue-400/50 focus:border-blue-400 focus:ring-blue-400/20 min-h-[60px]"
                    placeholder="What needs to be done..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-blue-200 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> Constraints
                  </Label>
                  <Input
                    value={blueprint.constraints}
                    onChange={(e) => handleBlueprintChange('constraints', e.target.value)}
                    className="bg-blue-900/30 border-blue-500/30 text-blue-100 placeholder:text-blue-400/50 focus:border-blue-400 focus:ring-blue-400/20"
                    placeholder="e.g., No analogies, use examples"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-blue-200 flex items-center gap-2">
                    <Layout className="w-4 h-4" /> Format
                  </Label>
                  <Input
                    value={blueprint.format}
                    onChange={(e) => handleBlueprintChange('format', e.target.value)}
                    className="bg-blue-900/30 border-blue-500/30 text-blue-100 placeholder:text-blue-400/50 focus:border-blue-400 focus:ring-blue-400/20"
                    placeholder="e.g., Markdown with code examples"
                  />
                </div>

                <Button 
                  onClick={handleGenerate}
                  disabled={isGenerateLoading}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-400 hover:to-cyan-400 text-white font-medium shadow-lg shadow-cyan-500/25 mt-4"
                >
                  {isGenerateLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating Final Response...
                    </>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4 mr-2" />
                      Generate Response
                    </>
                  )}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Column 3: Result */}
        <Card className={`bg-emerald-950/30 backdrop-blur-xl border-emerald-500/30 shadow-xl shadow-emerald-900/20 transition-all duration-500 ${result ? 'opacity-100' : 'opacity-50'} ${isExpanded ? 'fixed inset-4 z-50 lg:col-span-1' : ''}`}>
          <CardHeader className="border-b border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-500/20">
                  <Rocket className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <CardTitle className="text-emerald-100">Final Output</CardTitle>
                  <CardDescription className="text-emerald-300/70">
                    AI-generated response
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {result && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCopy}
                      className="text-emerald-300 hover:text-emerald-100 hover:bg-emerald-500/20"
                      title="Copy to clipboard"
                    >
                      {copied ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsExpanded(!isExpanded)}
                      className="text-emerald-300 hover:text-emerald-100 hover:bg-emerald-500/20"
                      title={isExpanded ? "Minimize" : "Expand"}
                    >
                      {isExpanded ? (
                        <Minimize2 className="w-4 h-4" />
                      ) : (
                        <Maximize2 className="w-4 h-4" />
                      )}
                    </Button>
                  </>
                )}
                {isExpanded && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsExpanded(false)}
                    className="text-emerald-300 hover:text-emerald-100 hover:bg-emerald-500/20"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {!result ? (
              <div className="flex flex-col items-center justify-center h-[300px] text-emerald-300/50">
                <Rocket className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-center">
                  Complete the blueprint and click &quot;Generate&quot; to see the result
                </p>
              </div>
            ) : (
              <div 
                className={`prose prose-invert prose-emerald max-w-none overflow-auto text-emerald-100 prose-headings:text-emerald-200 prose-p:text-emerald-100/90 prose-strong:text-emerald-200 prose-code:text-emerald-300 prose-code:bg-emerald-900/50 prose-pre:bg-emerald-900/30 prose-pre:border prose-pre:border-emerald-500/20 ${isExpanded ? 'h-[calc(100vh-180px)]' : 'min-h-[400px] max-h-[600px] resize-y'}`}
                style={!isExpanded ? { resize: 'vertical', overflow: 'auto' } : {}}
              >
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="text-center mt-8 text-slate-500 text-sm">
        <p>Human-in-the-Loop AI Middleware • Refine before you generate</p>
      </div>
    </main>
  );
}
