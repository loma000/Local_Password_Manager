import { Card, Container, Tabs, Title } from "@mantine/core";
import { useState } from "react";
import { LoginCard } from "../components/LoginCard";
import { SignUpCard } from "../components/SignUpCard";

export const LoginAndRegister = () => {
  const [tab, setTab] = useState<string | null>("login");
  const [signedUpUsername, setSignedUpUsername] = useState("");

  const handleSignedUp = (username: string) => {
    setSignedUpUsername(username);
    setTab("login");
  };

  return (
    <Container size="xs" py="xl">
      <Title order={1} ta="center" mb="lg">
        Password Manager
      </Title>
      {/* Card is position: relative, so it contains the LoadingOverlay. */}
      <Card withBorder shadow="sm" padding="lg">
        <Tabs value={tab} onChange={setTab} keepMounted={false}>
          <Tabs.List grow mb="md">
            <Tabs.Tab value="login">Login</Tabs.Tab>
            <Tabs.Tab value="signup">Sign up</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="login">
            <LoginCard initialUsername={signedUpUsername} />
          </Tabs.Panel>
          <Tabs.Panel value="signup">
            <SignUpCard onSignedUp={handleSignedUp} />
          </Tabs.Panel>
        </Tabs>
      </Card>
    </Container>
  );
};
