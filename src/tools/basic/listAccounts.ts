import { getAdminClient, extractPropertyId } from "../../client.js";
import type { Account, ListAccountsOutput } from "../../types.js";

/**
 * GA4 アカウント・プロパティ一覧を取得
 */
export async function listAccounts(): Promise<ListAccountsOutput> {
  const client = getAdminClient();
  
  const accounts: Account[] = [];
  
  // アカウント一覧を取得
  const [accountsResponse] = await client.listAccounts({});
  
  for (const account of accountsResponse || []) {
    if (!account.name || !account.displayName) continue;
    
    const accountId = account.name.replace("accounts/", "");
    const accountData: Account = {
      accountId,
      accountName: account.displayName,
      properties: [],
    };
    
    // このアカウントのプロパティ一覧を取得
    try {
      const [propertiesResponse] = await client.listProperties({
        filter: `parent:accounts/${accountId}`,
      });
      
      for (const property of propertiesResponse || []) {
        if (!property.name || !property.displayName) continue;
        
        accountData.properties.push({
          propertyId: extractPropertyId(property.name),
          propertyName: property.displayName,
        });
      }
    } catch (error) {
      // プロパティの取得に失敗しても続行
      console.error(`Failed to fetch properties for account ${accountId}:`, error);
    }
    
    accounts.push(accountData);
  }
  
  return { accounts };
}

