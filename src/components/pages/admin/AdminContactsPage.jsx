
"use client";

import { useState } from "react";
import { Button } from "reactstrap";
import { toast } from "react-toastify";

import { useAuth } from "@/context/AuthContext";

import {
  useContacts,
  useCreateContact,
  useDeleteContact,
  useUpdateContact,
} from "@/hooks/api/useContacts";

import { useEmployees } from "@/hooks/api/useEmployees";

import ContactForm from "./Contact/ContactForm";
import ContactList from "./Contact/ContactList";

const PAGE_SIZES = [10, 25, 50];

function getContactsPage(payload, page, perPage) {
  const contacts = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : [];

  const isPaginated = Array.isArray(payload?.data);
  const sourceMeta = payload?.meta ?? payload ?? {};

  const total = Number.isFinite(sourceMeta.total)
    ? sourceMeta.total
    : contacts.length;

  const lastPage = Number.isFinite(sourceMeta.last_page)
    ? sourceMeta.last_page
    : Math.max(1, Math.ceil(total / perPage));

  const currentPage = Number.isFinite(sourceMeta.current_page)
    ? sourceMeta.current_page
    : page;

  return {
    contacts: isPaginated
      ? contacts
      : contacts.slice((page - 1) * perPage, page * perPage),

    meta: {
      current_page: currentPage,
      last_page: lastPage,
      from: sourceMeta.from ?? (
        total ? (currentPage - 1) * perPage + 1 : 0
      ),
      to: sourceMeta.to ?? Math.min(currentPage * perPage, total),
      total,
    },
  };
}

function preparePayload(values) {
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: values.email.trim() || null,
    company: values.company.trim() || null,
    assigned_to: values.assigned_to
      ? Number(values.assigned_to)
      : null,
  };
}

export default function AdminContactsPage() {
  const { status } = useAuth();
  const authenticated = status === "authenticated";

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(PAGE_SIZES[0]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);

  // Queries
  const contactsQuery = useContacts(
    { page, per_page: perPage },
    authenticated
  );

  const employeesQuery = useEmployees(authenticated);

  // Mutations
  const createMutation = useCreateContact();
  const updateMutation = useUpdateContact();
  const deleteMutation = useDeleteContact();

  const { contacts, meta } = getContactsPage(
    contactsQuery.data,
    page,
    perPage
  );

  const employees = employeesQuery.data ?? [];

  const mutationError =
    createMutation.error ??
    updateMutation.error ??
    deleteMutation.error;

  const saving =
    createMutation.isPending ||
    updateMutation.isPending;

  function resetMutations() {
    createMutation.reset();
    updateMutation.reset();
  }

  function closeForm() {
    setFormOpen(false);
    setEditingContact(null);
    resetMutations();
  }

  function openCreateForm() {
    resetMutations();
    setEditingContact(null);
    setFormOpen(true);
  }

  function openEditForm(contact) {
    resetMutations();
    setEditingContact(contact);
    setFormOpen(true);
  }

  function handleSubmit(values, { resetForm }) {
    const body = preparePayload(values);

    const options = {
      onSuccess: () => {
        toast.success(
          editingContact
            ? "Contact updated."
            : "Contact created."
        );

        resetForm();
        closeForm();
      },
    };

    if (editingContact) {
      updateMutation.mutate(
        {
          id: editingContact.id,
          values: body,
        },
        options
      );
    } else {
      createMutation.mutate(body, options);
    }
  }

  function handleDelete(contact) {
    const confirmed = window.confirm(
      `Delete the contact "${contact.name}"?`
    );

    if (!confirmed) return;

    deleteMutation.mutate(contact.id, {
      onSuccess: () => {
        if (contacts.length === 1 && page > 1) {
          setPage(page - 1);
        }

        toast.success("Contact deleted.");
      },
    });
  }

  function handlePerPageChange(value) {
    setPerPage(value);
    setPage(1);
  }

  return (
    <main className="admin-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">MASTER DATA</p>
          <h1>Contacts</h1>
          <p className="page-description">
            Manage customer contacts and employee assignments.
          </p>
        </div>

        {!formOpen && (
          <Button
            className="button button-primary"
            onClick={openCreateForm}
            type="button"
          >
            Add contact
          </Button>
        )}
      </div>

      {/* Separate form component */}
      {formOpen && (
        <ContactForm
          contact={editingContact}
          employees={employees}
          employeesError={employeesQuery.error?.message}
          mutationError={mutationError?.message}
          saving={saving}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {/* Separate list component */}
      {!formOpen && (
      <ContactList
        contacts={contacts}
        employees={employees}
        meta={meta}
        loading={contactsQuery.isLoading}
        fetching={contactsQuery.isFetching}
        error={contactsQuery.error?.message}
        deletePending={deleteMutation.isPending}
        perPage={perPage}
        onPerPageChange={handlePerPageChange}
        onPageChange={setPage}
        onEdit={openEditForm}
        onDelete={handleDelete}
      />
      )}
    </main>
  );
}
