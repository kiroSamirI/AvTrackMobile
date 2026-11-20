{/* <FlatList
keyboardShouldPersistTaps={"handled"}
contentContainerStyle={{
  marginHorizontal: 20,
  paddingBottom: 80,
  ...(customStyle || {}),
}}
data={items}
keyExtractor={(item, index) => index.toString()}
renderItem={() => (
  
)}
ListFooterComponent={renderFooter}
ListEmptyComponent={renderEmptyState}
refreshControl={
  <RefreshControl
    refreshing={isRefreshing}
    onRefresh={onRefresh ? onRefresh : () => fetchItemsData(1)}
  />
}
onMomentumScrollBegin={() => setOnMomentumScrollBegin(false)}
onScrollEndDrag={handleLoadMore}
/> */}