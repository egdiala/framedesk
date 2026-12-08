/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  fragment ContentFields on Content {\n    id\n    workspaceId\n    title\n    description\n    thumbnailUrl\n    type\n    publicationStatus\n    visibility\n    processingStatus\n    processingProgress\n    updatedAt\n  }\n": typeof types.ContentFieldsFragmentDoc,
    "\n  query WorkspaceContent($workspaceId: ID!, $search: String, $filter: ContentFilter) {\n    workspaceContent(workspaceId: $workspaceId, search: $search, filter: $filter) {\n      ...ContentFields\n    }\n  }\n": typeof types.WorkspaceContentDocument,
    "\n  query ContentDetail($workspaceId: ID!, $id: ID!) {\n    content(workspaceId: $workspaceId, id: $id) {\n      ...ContentFields\n    }\n  }\n": typeof types.ContentDetailDocument,
    "\n  mutation UpdateContentMetadata($input: UpdateContentInput!) {\n    updateContentMetadata(input: $input) {\n      ...ContentFields\n    }\n  }\n": typeof types.UpdateContentMetadataDocument,
    "\n  mutation PublishContent($workspaceId: ID!, $id: ID!, $idempotencyKey: ID!) {\n    publishContent(workspaceId: $workspaceId, id: $id, idempotencyKey: $idempotencyKey) {\n      ...ContentFields\n    }\n  }\n": typeof types.PublishContentDocument,
    "\n  mutation UnpublishContent($workspaceId: ID!, $id: ID!, $idempotencyKey: ID!) {\n    unpublishContent(workspaceId: $workspaceId, id: $id, idempotencyKey: $idempotencyKey) {\n      ...ContentFields\n    }\n  }\n": typeof types.UnpublishContentDocument,
    "\n  query WorkspacePermissions($workspaceId: ID!) {\n    workspacePermissions(workspaceId: $workspaceId) {\n      workspaceId\n      role\n      canEdit\n      canPublish\n      canUnpublish\n    }\n  }\n": typeof types.WorkspacePermissionsDocument,
    "\n  query Workspaces {\n    workspaces {\n      id\n      name\n      slug\n    }\n  }\n": typeof types.WorkspacesDocument,
};
const documents: Documents = {
    "\n  fragment ContentFields on Content {\n    id\n    workspaceId\n    title\n    description\n    thumbnailUrl\n    type\n    publicationStatus\n    visibility\n    processingStatus\n    processingProgress\n    updatedAt\n  }\n": types.ContentFieldsFragmentDoc,
    "\n  query WorkspaceContent($workspaceId: ID!, $search: String, $filter: ContentFilter) {\n    workspaceContent(workspaceId: $workspaceId, search: $search, filter: $filter) {\n      ...ContentFields\n    }\n  }\n": types.WorkspaceContentDocument,
    "\n  query ContentDetail($workspaceId: ID!, $id: ID!) {\n    content(workspaceId: $workspaceId, id: $id) {\n      ...ContentFields\n    }\n  }\n": types.ContentDetailDocument,
    "\n  mutation UpdateContentMetadata($input: UpdateContentInput!) {\n    updateContentMetadata(input: $input) {\n      ...ContentFields\n    }\n  }\n": types.UpdateContentMetadataDocument,
    "\n  mutation PublishContent($workspaceId: ID!, $id: ID!, $idempotencyKey: ID!) {\n    publishContent(workspaceId: $workspaceId, id: $id, idempotencyKey: $idempotencyKey) {\n      ...ContentFields\n    }\n  }\n": types.PublishContentDocument,
    "\n  mutation UnpublishContent($workspaceId: ID!, $id: ID!, $idempotencyKey: ID!) {\n    unpublishContent(workspaceId: $workspaceId, id: $id, idempotencyKey: $idempotencyKey) {\n      ...ContentFields\n    }\n  }\n": types.UnpublishContentDocument,
    "\n  query WorkspacePermissions($workspaceId: ID!) {\n    workspacePermissions(workspaceId: $workspaceId) {\n      workspaceId\n      role\n      canEdit\n      canPublish\n      canUnpublish\n    }\n  }\n": types.WorkspacePermissionsDocument,
    "\n  query Workspaces {\n    workspaces {\n      id\n      name\n      slug\n    }\n  }\n": types.WorkspacesDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ContentFields on Content {\n    id\n    workspaceId\n    title\n    description\n    thumbnailUrl\n    type\n    publicationStatus\n    visibility\n    processingStatus\n    processingProgress\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment ContentFields on Content {\n    id\n    workspaceId\n    title\n    description\n    thumbnailUrl\n    type\n    publicationStatus\n    visibility\n    processingStatus\n    processingProgress\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WorkspaceContent($workspaceId: ID!, $search: String, $filter: ContentFilter) {\n    workspaceContent(workspaceId: $workspaceId, search: $search, filter: $filter) {\n      ...ContentFields\n    }\n  }\n"): (typeof documents)["\n  query WorkspaceContent($workspaceId: ID!, $search: String, $filter: ContentFilter) {\n    workspaceContent(workspaceId: $workspaceId, search: $search, filter: $filter) {\n      ...ContentFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ContentDetail($workspaceId: ID!, $id: ID!) {\n    content(workspaceId: $workspaceId, id: $id) {\n      ...ContentFields\n    }\n  }\n"): (typeof documents)["\n  query ContentDetail($workspaceId: ID!, $id: ID!) {\n    content(workspaceId: $workspaceId, id: $id) {\n      ...ContentFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateContentMetadata($input: UpdateContentInput!) {\n    updateContentMetadata(input: $input) {\n      ...ContentFields\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateContentMetadata($input: UpdateContentInput!) {\n    updateContentMetadata(input: $input) {\n      ...ContentFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation PublishContent($workspaceId: ID!, $id: ID!, $idempotencyKey: ID!) {\n    publishContent(workspaceId: $workspaceId, id: $id, idempotencyKey: $idempotencyKey) {\n      ...ContentFields\n    }\n  }\n"): (typeof documents)["\n  mutation PublishContent($workspaceId: ID!, $id: ID!, $idempotencyKey: ID!) {\n    publishContent(workspaceId: $workspaceId, id: $id, idempotencyKey: $idempotencyKey) {\n      ...ContentFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UnpublishContent($workspaceId: ID!, $id: ID!, $idempotencyKey: ID!) {\n    unpublishContent(workspaceId: $workspaceId, id: $id, idempotencyKey: $idempotencyKey) {\n      ...ContentFields\n    }\n  }\n"): (typeof documents)["\n  mutation UnpublishContent($workspaceId: ID!, $id: ID!, $idempotencyKey: ID!) {\n    unpublishContent(workspaceId: $workspaceId, id: $id, idempotencyKey: $idempotencyKey) {\n      ...ContentFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WorkspacePermissions($workspaceId: ID!) {\n    workspacePermissions(workspaceId: $workspaceId) {\n      workspaceId\n      role\n      canEdit\n      canPublish\n      canUnpublish\n    }\n  }\n"): (typeof documents)["\n  query WorkspacePermissions($workspaceId: ID!) {\n    workspacePermissions(workspaceId: $workspaceId) {\n      workspaceId\n      role\n      canEdit\n      canPublish\n      canUnpublish\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Workspaces {\n    workspaces {\n      id\n      name\n      slug\n    }\n  }\n"): (typeof documents)["\n  query Workspaces {\n    workspaces {\n      id\n      name\n      slug\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;