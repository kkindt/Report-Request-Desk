import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { Pagination, type PaginationProps } from './Pagination';

function Stateful(props: PaginationProps) {
  const [page, setPage] = useState(props.page);
  return (
    <>
      <Pagination {...props} page={page} onPageChange={setPage} />
      <p style={{ marginTop: '1rem' }}>Showing page {page} of {props.pageCount}.</p>
    </>
  );
}

const meta = preview.meta({
  title: 'Components/Pagination',
  component: Pagination,
  args: { page: 1, pageCount: 5, onPageChange: () => {}, label: 'Request table pages' },
  render: (args) => <Stateful {...args} />,
});

export const FewPages = meta.story({});
export const ManyPages = meta.story({ args: { page: 6, pageCount: 12 } });
export const LastPage = meta.story({ args: { page: 12, pageCount: 12 } });
