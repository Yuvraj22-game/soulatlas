"""Optional map asset regeneration; SPDX-License-Identifier: AGPL-3.0-or-later."""
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from mpl_toolkits.basemap import Basemap
fig=plt.figure(figsize=(12,6),dpi=120)
ax=fig.add_axes([0,0,1,1]);m=Basemap(projection='cyl',llcrnrlat=-90,urcrnrlat=90,llcrnrlon=-180,urcrnrlon=180,resolution='c',ax=ax)
m.drawmapboundary(fill_color='#e7f1f7',linewidth=0);m.fillcontinents(color='#d2dfd1',lake_color='#e7f1f7');m.drawcoastlines(color='#91a49d',linewidth=.4);m.drawcountries(color='#a6b5ad',linewidth=.25);ax.axis('off');fig.savefig(Path(__file__).parent/'static/world.png',dpi=120);plt.close(fig)
