import { PageContainer, type PageContainerProps } from "@ant-design/pro-components";

export type AppPageContainerProps = PageContainerProps;

export function AppPageContainer({
  children,
  header,
  className = "",
  ...props
}: AppPageContainerProps) {
  return (
    <PageContainer
      header={{
        ghost: true,
        ...header,
      }}
      className={`[&_.ant-pro-page-container-warp-page-header]:!px-0 [&_.ant-pro-page-container-warp-page-header]:!pt-0 [&_.ant-pro-page-container-children-container]:!px-0 [&_.ant-pro-page-container-children-container]:!pb-0 ${className}`}
      {...props}
    >
      {children}
    </PageContainer>
  );
}
