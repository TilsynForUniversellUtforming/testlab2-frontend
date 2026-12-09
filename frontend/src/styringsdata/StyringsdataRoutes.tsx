import { AppRoute } from '@common/util/routeUtils';
import { Outlet, redirect, RouteObject } from 'react-router';

import {
  createStyringsdataKontroll,
  createStyringsdataLoeysing,
  updateStyringsdataKontroll,
  updateStyringsdataLoeysing,
} from './api/styringsdata-api';
import StyringsdataFormKontroll from './kontroll/StyringsdataFormKontroll';
import StyringsdataFormLoeysing from './loeysing/StyringsdataFormLoeysing';
import {
  getAllStyringsdata,
  styringsdataLoader,
  styringsdataLoaderKontroll,
} from './StyringsdataRoutes.loader';
import { StyringsdataKontroll, StyringsdataLoeysing } from './types';
import StyringsdataList from './list/StyringsdataList';
import sakerImg from '../assets/saker.svg';

export const STYRINGSDATA_ROOT: AppRoute = {
  navn: 'Styringsdata',
  path: 'styringsdata',
  imgSrc: sakerImg,
};

export const STYRINGSDATA_KONTROLL_ROOT: AppRoute = {
  navn: 'Styringsdata kontroll',
  path: ':kontrollId',
  parentRoute: STYRINGSDATA_ROOT,
};

export const STYRINGSDATA_LOEYSING: AppRoute = {
  navn: 'Styringsdata løysing',
  path: ':loeysingId',
  parentRoute: STYRINGSDATA_KONTROLL_ROOT,
};

export const StyringsdataRoutes: RouteObject = {
  path: STYRINGSDATA_ROOT.path,
  handle: { name: STYRINGSDATA_ROOT.navn },
  element: <Outlet />,
  children: [
    {
      index: true,
      element: <StyringsdataList />,
      loader: getAllStyringsdata,
    },
    {
      path: STYRINGSDATA_KONTROLL_ROOT.path,
      handle: { name: STYRINGSDATA_KONTROLL_ROOT.navn },
      element: <Outlet />,
      children: [
        {
          index: true,
          element: <StyringsdataFormKontroll />,
          action: async ({ request }) => {
            const formData = (await request.json()) as StyringsdataKontroll;
            switch (request.method) {
              case 'POST': {
                const styringsdata = await createStyringsdataKontroll(formData);
                return redirect(`?styringsdataId=${styringsdata.id}`);
              }
              case 'PUT': {
                return await updateStyringsdataKontroll(formData);
              }
            }
          },
          loader: styringsdataLoaderKontroll,
        },
        {
          path: STYRINGSDATA_LOEYSING.path,
          element: <StyringsdataFormLoeysing />,
          handle: { name: STYRINGSDATA_LOEYSING.navn },
          action: async ({ request }) => {
            const formData = (await request.json()) as StyringsdataLoeysing;
            switch (request.method) {
              case 'POST': {
                const styringsdata = await createStyringsdataLoeysing(formData);
                return redirect(`?styringsdataId=${styringsdata.id}`);
              }
              case 'PUT': {
                return await updateStyringsdataLoeysing(formData);
              }
            }
          },
          loader: styringsdataLoader,
        },
      ],
    },
  ],
};
