import { Button, Group, Table, Text } from "@mantine/core";
import type { VaultEntry } from "../utils/vault";
import { PasswordCell } from "./PasswordCell";

interface VaultTableProps {
  entries: VaultEntry[];
  emptyMessage: string;
  onEdit: (entry: VaultEntry) => void;
  onDelete: (entry: VaultEntry) => void;
}

export const VaultTable = ({
  entries,
  emptyMessage,
  onEdit,
  onDelete,
}: VaultTableProps) => (
  <Table.ScrollContainer minWidth={700}>
    <Table verticalSpacing="sm" highlightOnHover>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Site</Table.Th>
          <Table.Th>Username</Table.Th>
          <Table.Th>Password</Table.Th>
          <Table.Th>Actions</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {entries.map((entry) => (
          <Table.Tr key={entry.id}>
            <Table.Td>{entry.site}</Table.Td>
            <Table.Td>{entry.username}</Table.Td>
            <Table.Td>
              <PasswordCell password={entry.password} />
            </Table.Td>
            <Table.Td>
              <Group gap="xs" wrap="nowrap">
                <Button
                  size="compact-sm"
                  variant="light"
                  aria-label={`Edit ${entry.site}`}
                  onClick={() => onEdit(entry)}
                >
                  Edit
                </Button>
                <Button
                  size="compact-sm"
                  variant="light"
                  color="red"
                  aria-label={`Delete ${entry.site}`}
                  onClick={() => onDelete(entry)}
                >
                  Delete
                </Button>
              </Group>
            </Table.Td>
          </Table.Tr>
        ))}
        {entries.length === 0 && (
          <Table.Tr>
            <Table.Td colSpan={4}>
              <Text c="dimmed" ta="center" py="lg">
                {emptyMessage}
              </Text>
            </Table.Td>
          </Table.Tr>
        )}
      </Table.Tbody>
    </Table>
  </Table.ScrollContainer>
);
