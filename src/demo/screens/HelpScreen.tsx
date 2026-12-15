import { Button } from '../../components/Button/Button';

export function HelpScreen({ onReset }: { onReset: () => void }) {
  return (
    <>
      <h1 id="page-title" tabIndex={-1}>Help</h1>
      <div className="panel prose">
        <h2>What this demo is</h2>
        <p>
          A Requester asks for a custom report, a Reviewer checks it, and an Admin approves or rejects it. The demo exists to show
          the component library working in a real flow. Every name, branch and number is invented.
        </p>
        <h2>How to try it</h2>
        <ol>
          <li>Choose <strong>Requester</strong> in “View as” and create a request.</li>
          <li>Switch to <strong>Reviewer</strong>, open the request and send it for approval.</li>
          <li>Switch to <strong>Admin</strong> and approve or reject it.</li>
          <li>Switch to <strong>Viewer</strong> to see what a read-only role sees.</li>
        </ol>
        <h2>There is no sign-in</h2>
        <p>The “View as” menu stands in for signing in. Changing it reshapes the data and the actions on every screen.</p>
        <h2>Start over</h2>
        <p>Your changes are kept for this browser tab only. Reset to go back to the 20 sample requests.</p>
        <Button onClick={onReset}>Reset demo data</Button>
      </div>
    </>
  );
}
