import { Button, Group, LoadingOverlay, Modal, Text } from "@mantine/core";
import type { VaultEntry } from "../utils/vault";

interface DeleteModalProps {
  opened: boolean;
  entry: VaultEntry | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteModal = ({
  opened,
  entry,
  loading,
  onClose,
  onConfirm,
}: DeleteModalProps) => {
  const handleClose = () => {
    if (!loading) onClose();
  };

  return (
    <Modal opened={opened} onClose={handleClose} title="Delete password?">
      <LoadingOverlay visible={loading} />
      <Text mb="lg">
        The password for <b>{entry?.site}</b> ({entry?.username}) will be deleted.
        This cannot be undone.
      </Text>
      <Group justify="flex-end" gap="xs">
        <Button variant="default" onClick={handleClose} data-autofocus>
          Cancel
        </Button>
        <Button color="red" onClick={onConfirm}>
          Delete
        </Button>
      </Group>
    </Modal>
  );
};
