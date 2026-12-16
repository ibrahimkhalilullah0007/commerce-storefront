import App from "../App";

// The home page is generated ahead and refreshed hourly because the sample catalogue changes rarely.
export const revalidate = 3600;

export default function HomePage() {
  return <App />;
}
