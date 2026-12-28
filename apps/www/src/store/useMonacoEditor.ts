import { create } from "zustand";

type MonacoTextEditor = {
  revealLineInCenter: (line: number) => void;
  setPosition: (position: { lineNumber: number; column: number }) => void;
  focus: () => void;
};

type MonacoEditorState = {
  editor: MonacoTextEditor | null;
  setEditor: (editor: MonacoTextEditor | null) => void;
  revealLine: (line: number) => void;
};

const useMonacoEditor = create<MonacoEditorState>()((set, get) => ({
  editor: null,
  setEditor: editorInstance => set({ editor: editorInstance }),
  revealLine: line => {
    const monacoEditor = get().editor;
    if (!monacoEditor) return;
    monacoEditor.revealLineInCenter(line);
    monacoEditor.setPosition({ lineNumber: line, column: 1 });
    monacoEditor.focus();
  },
}));

export default useMonacoEditor;
