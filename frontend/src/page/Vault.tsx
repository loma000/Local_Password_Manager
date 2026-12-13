import {
  Box,
  Button,
  Container,
  Group,
  LoadingOverlay,
  TextInput,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useCallback, useEffect, useState } from "react";
import { api } from "../api/api";
import { DeleteModal } from "../components/DeleteModal";
import { EntryModal } from "../components/EntryModal";
import { VaultTable } from "../components/VaultTable";
import { useAuth } from "../context/AuthContext";
import type { secret } from "../props/types";
import {
  isUnauthorized,
  notifyError,
  notifySessionExpired,
  notifySuccess,
} from "../utils/notify";
import { toVaultEntries, type VaultEntry } from "../utils/vault";

export const Vault = ({ token }: { token: string }) => {
  const { logout, clearSession } = useAuth();
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // The selected entry is kept while a modal closes, so its text does not flicker.
  const [selected, setSelected] = useState<VaultEntry | null>(null);
  const [entryOpened, entryModal] = useDisclosure(false);
  const [deleteOpened, deleteModal] = useDisclosure(false);

  const handleError = useCallback(
    (title: string, error: unknown) => {
      if (isUnauthorized(error)) {
        clearSession();
        notifySessionExpired();
      } else {
        notifyError(title, error);
      }
    },
    [clearSession],
  );

  const loadEntries = useCallback(async () => {
    try {
      setEntries(toVaultEntries(await api.fetch_password(token)));
    } catch (error) {
      handleError("Could not load passwords", error);
    } finally {
      setLoading(false);
    }
  }, [token, handleError]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const reloadEntries = () => {
    setLoading(true);
    return loadEntries();
  };

  const handleSave = async (values: secret) => {
    const { site, username, password } = values;
    setSaving(true);
    try {
      if (selected) {
        await api.update_password(token, selected.id, site, username, password);
      } else {
        await api.store_password(token, site, username, password);
      }
    } catch (error) {
      handleError("Could not save password", error);
      return;
    } finally {
      setSaving(false);
    }
    entryModal.close();
    notifySuccess(selected ? "Password updated" : "Password added");
    await reloadEntries();
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await api.delete_password(token, selected.id);
    } catch (error) {
      handleError("Could not delete password", error);
      return;
    } finally {
      setSaving(false);
    }
    deleteModal.close();
    notifySuccess("Password deleted");
    await reloadEntries();
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
      notifySuccess("Logged out");
    } catch (error) {
      handleError("The server did not confirm the logout", error);
    }
  };

  const openEntry = (entry: VaultEntry | null) => {
    setSelected(entry);
    entryModal.open();
  };

  const openDelete = (entry: VaultEntry) => {
    setSelected(entry);
    deleteModal.open();
  };

  const query = search.trim().toLowerCase();
  const filtered = entries.filter((entry) =>
    entry.site.toLowerCase().includes(query),
  );

  return (
    <Container size="lg" py="xl">
      <Group justify="space-between" mb="lg">
        <Title order={1}>Vault</Title>
        <Button variant="default" onClick={handleLogout}>
          Logout
        </Button>
      </Group>

      <Group mb="md">
        <TextInput
          flex={1}
          placeholder="Search by site"
          aria-label="Search by site"
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
        />
        <Button onClick={() => openEntry(null)}>Add password</Button>
      </Group>

      <Box pos="relative" mih={160}>
        <LoadingOverlay visible={loading} />
        <VaultTable
          entries={filtered}
          emptyMessage={query ? "No matching sites" : "No passwords to show"}
          onEdit={openEntry}
          onDelete={openDelete}
        />
      </Box>

      <EntryModal
        opened={entryOpened}
        entry={selected}
        loading={saving}
        onClose={entryModal.close}
        onSubmit={handleSave}
      />
      <DeleteModal
        opened={deleteOpened}
        entry={selected}
        loading={saving}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
      />
    </Container>
  );
};
