import { Button, LoadingOverlay, PasswordInput, Stack, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { notifyError, notifySuccess } from "../utils/notify";

export const LoginCard = ({ initialUsername }: { initialUsername: string }) => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const form = useForm({
    initialValues: { username: initialUsername, password: "" },
    validate: {
      username: (value) => (value.trim() ? null : "Enter your username"),
      password: (value) => (value ? null : "Enter your password"),
    },
  });

  const handleSubmit = form.onSubmit(async ({ username, password }) => {
    setLoading(true);
    try {
      await login(username.trim(), password);
      notifySuccess("Logged in");
    } catch (error) {
      notifyError("Login failed", error);
    } finally {
      setLoading(false);
    }
  });

  return (
    <form onSubmit={handleSubmit}>
      <LoadingOverlay visible={loading} />
      <Stack>
        <TextInput
          label="Username"
          autoComplete="username"
          {...form.getInputProps("username")}
        />
        <PasswordInput
          label="Master password"
          autoComplete="current-password"
          {...form.getInputProps("password")}
        />
        <Button type="submit">Login</Button>
      </Stack>
    </form>
  );
};
