import { Button, LoadingOverlay, PasswordInput, Stack, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { api } from "../api/api";
import { notifyError, notifySuccess } from "../utils/notify";

interface SignUpCardProps {
  onSignedUp: (username: string) => void;
}

export const SignUpCard = ({ onSignedUp }: SignUpCardProps) => {
  const [loading, setLoading] = useState(false);
  const form = useForm({
    initialValues: { username: "", password: "", confirm: "" },
    // Same limits as the backend validator.
    validate: {
      username: (value) => {
        const { length } = value.trim();
        return length >= 3 && length <= 32 ? null : "Use 3 to 32 characters";
      },
      password: (value) =>
        value.length >= 12 ? null : "Use at least 12 characters",
      confirm: (value, values) =>
        value === values.password ? null : "Passwords do not match",
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    const username = values.username.trim();
    setLoading(true);
    try {
      await api.signup(username, values.password);
      notifySuccess("Account created. You can log in now.");
      onSignedUp(username);
    } catch (error) {
      notifyError("Sign up failed. Username already used", error);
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
          description="At least 12 characters"
          autoComplete="new-password"
          {...form.getInputProps("password")}
        />
        <PasswordInput
          label="Confirm master password"
          autoComplete="new-password"
          {...form.getInputProps("confirm")}
        />
        <Button type="submit">Sign up</Button>
      </Stack>
    </form>
  );
};
