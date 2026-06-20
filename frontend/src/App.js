// App.js — full-height flex-column layout

import { PipelineToolbar } from './toolbar';
import { PipelineUI }      from './ui';
import { SubmitButton }    from './submit';
import './index.css';

function App() {
  return (
    <div style={{
      position:       'relative',
      width:          '100vw',
      height:         '100vh',
      background:     '#0d1117',
      overflow:       'hidden',
    }}>
      {/* Floating toolbar — positioned absolutely at top */}
      <PipelineToolbar />

      {/* Canvas — takes 100% space */}
      <PipelineUI />

      {/* Floating submit controls & result cards */}
      <SubmitButton />
    </div>
  );
}

export default App;
