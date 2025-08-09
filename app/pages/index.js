const { useEffect } = require("react");
const { useRouter } = require("next/router");

function Home() {
  const router = useRouter();

  useEffect(() => {
    router.push("/login"); // Redirect to login
  }, []);

  return null;
}

module.exports = Home;
