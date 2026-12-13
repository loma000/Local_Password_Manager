import {
  Button,
  Group,
  LoadingOverlay,
  Modal,
  PasswordInput,
  Stack,
  TextInput,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import type { secret } from "../props/types";
import { generatePassword } from "../utils/password";
import type { VaultEntry } from "../utils/vault";
import { PasswordStrengthBar } from "./PasswordStrengthBar";

interface EntryFormProps {
  entry: VaultEntry | null;
  onCancel: () => void;
  onSubmit: (values: secret) => void;
}

const EntryForm = ({ entry, onCancel, onSubmit }: EntryFormProps) => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const form = useForm<secret>({
    initialValues: {
      site: entry?.site ?? "",
      username: entry?.username ?? "",
      password: entry?.password ?? "",
    },
    validate: {
      site: (value) => (value.trim() ? null : "Enter a site"),
      username: (value) => (value.trim() ? null : "Enter a username"),
      password: (value) => (value ? null : "Enter a password"),
    },
  });

  const handleGenerate = () => {
    form.setFieldValue("password", generatePassword());
    setPasswordVisible(true);
  };

  return (
    <form
      onSubmit={form.onSubmit(({ site, username, password }) =>
        onSubmit({ site: site.trim(), username: username.trim(), password }),
      )}
    >
      <Stack>
        <TextInput
          label="Site"
          placeholder="example.com"
          data-autofocus
          {...form.getInputProps("site")}
        />
        <TextInput
          label="Username"
          autoComplete="off"
          {...form.getInputProps("username")}
        />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          visible={passwordVisible}
          onVisibilityChange={setPasswordVisible}
          {...form.getInputProps("password")}
        />
        <PasswordStrengthBar password={form.values.password} />
        <Group justify="space-between">
          <Button variant="light" onClick={handleGenerate}>
            Generate password
          </Button>
          <Group gap="xs">
            <Button variant="default" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </Group>
        </Group>
      </Stack>
    </form>
  );
};

interface EntryModalProps {
  opened: boolean;
  /** The entry to edit, or null to add a new one. */
  entry: VaultEntry | null;
  loading: boolean;
  onClose: () => void;
  onSubmit: (values: secret) => void;
}

export const EntryModal = ({
  opened,
  entry,
  loading,
  onClose,
  onSubmit,
}: EntryModalProps) => {
  const handleClose = () => {
    if (!loading) onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={entry ? "Edit password" : "Add password"}
    >
      <LoadingOverlay visible={loading} />
      {/* The key resets the form when a different entry is opened. */}
      <EntryForm
        key={entry?.id ?? "new"}
        entry={entry}
        onCancel={handleClose}
        onSubmit={onSubmit}
      />
    </Modal>
  );
};
